// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// Bảo hiểm lúa theo chỉ số độ mặn (bản minh họa, chưa kiểm toán).
/// Độ mặn tính bằng phần trăm g/L (3,5 g/L = 350). Tiền tính bằng VNĐ; contract không giữ hay chuyển tiền,
/// chỉ ghi nhận lệnh chi để ngân hàng thực hiện. Đồng thuận 2/3 và trượt 72 giờ tính ngoài chuỗi (payout.js).
contract SalinityInsurance {
    struct Policy {
        bytes32 farmerId;   // mã ẩn danh của HTX
        bytes32 stationId;
        bytes32 season;
        bytes32 termsHash;  // mã băm điều khoản đã công bố
        uint256 sumInsured;
        uint256 paid;       // lũy kế đã ghi nhận chi
        uint32 a;           // mốc bắt đầu chi
        uint32 b;           // mốc chi hết
    }

    address public immutable insurer;
    address public immutable oracle;

    mapping(bytes32 => Policy) public policies;
    mapping(bytes32 => bool) public insured;                          // HTX + trạm + vụ
    mapping(bytes32 => mapping(bytes32 => bool)) public usedReports;   // hợp đồng + bản tin
    mapping(bytes32 => mapping(bytes32 => uint256)) public payouts;    // hợp đồng + bản tin => số tiền chờ chi
    mapping(bytes32 => bool) public usedBankRefs;

    event PolicyCreated(bytes32 indexed policyId, bytes32 indexed farmerId, bytes32 termsHash, uint256 sumInsured, uint32 a, uint32 b);
    event ReadingRecorded(bytes32 indexed policyId, bytes32 indexed reportId, uint32 index);
    event PayoutApproved(bytes32 indexed policyId, bytes32 indexed reportId, uint256 amount, uint256 totalPaid);
    event PendingReview(bytes32 indexed policyId, bytes32 indexed reportId);
    event BankConfirmed(bytes32 indexed policyId, bytes32 indexed reportId, bytes32 bankRef, uint256 amount);

    modifier only(address who) {
        require(msg.sender == who, "khong co quyen");
        _;
    }

    constructor(address _oracle) {
        require(_oracle != address(0), "oracle rong");
        insurer = msg.sender;
        oracle = _oracle;
    }

    /// Điều khoản ghi một lần, không có hàm sửa: biểu không đổi trong vụ.
    function createPolicy(
        bytes32 policyId, bytes32 farmerId, bytes32 stationId, bytes32 season,
        bytes32 termsHash, uint256 sumInsured, uint32 a, uint32 b
    ) external only(insurer) {
        require(policies[policyId].sumInsured == 0, "hop dong da ton tai");
        require(sumInsured > 0 && b > a, "tham so sai");
        bytes32 key = keccak256(abi.encode(farmerId, stationId, season));
        require(!insured[key], "da bao hiem vu nay");
        insured[key] = true;
        policies[policyId] = Policy(farmerId, stationId, season, termsHash, sumInsured, 0, a, b);
        emit PolicyCreated(policyId, farmerId, termsHash, sumInsured, a, b);
    }

    /// 0 đến A: 0; giữa A và B: đường thẳng; từ B: toàn bộ.
    function entitlement(bytes32 policyId, uint32 index) public view returns (uint256) {
        Policy storage p = policies[policyId];
        require(p.sumInsured > 0, "khong co hop dong");
        if (index <= p.a) return 0;
        if (index >= p.b) return p.sumInsured;
        return p.sumInsured * (index - p.a) / (p.b - p.a);
    }

    /// S đã qua đồng thuận. Chỉ ghi nhận phần chênh so với số đã chi; giảm thì không thu hồi.
    function submitIndex(bytes32 policyId, bytes32 reportId, uint32 index) external only(oracle) {
        uint256 target = entitlement(policyId, index);
        _useReport(policyId, reportId);
        emit ReadingRecorded(policyId, reportId, index);
        Policy storage p = policies[policyId];
        if (target > p.paid) {
            uint256 amount = target - p.paid;
            p.paid = target;
            payouts[policyId][reportId] = amount;
            emit PayoutApproved(policyId, reportId, amount, target);
        }
    }

    /// Dữ liệu thiếu hoặc không đồng thuận: ghi "chờ kiểm tra", không chi, không từ chối.
    function markPending(bytes32 policyId, bytes32 reportId) external only(oracle) {
        require(policies[policyId].sumInsured > 0, "khong co hop dong");
        _useReport(policyId, reportId);
        emit PendingReview(policyId, reportId);
    }

    /// Neo mã giao dịch ngân hàng: mỗi lệnh chi xác nhận một lần, mỗi mã dùng một lần.
    function confirmBank(bytes32 policyId, bytes32 reportId, bytes32 bankRef) external only(insurer) {
        uint256 amount = payouts[policyId][reportId];
        require(amount > 0, "khong co lenh cho chi");
        require(!usedBankRefs[bankRef], "ma ngan hang da dung");
        usedBankRefs[bankRef] = true;
        delete payouts[policyId][reportId];
        emit BankConfirmed(policyId, reportId, bankRef, amount);
    }

    function _useReport(bytes32 policyId, bytes32 reportId) private {
        require(!usedReports[policyId][reportId], "ban tin trung");
        usedReports[policyId][reportId] = true;
    }
}

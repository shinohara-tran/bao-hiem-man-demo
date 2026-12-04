// Chạy: npm i --no-save solc ganache ethers && node contracts/SalinityInsurance.test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const solc = require('solc'), ganache = require('ganache'), { ethers } = require('ethers');

(async () => {
  const out = JSON.parse(solc.compile(JSON.stringify({
    language: 'Solidity',
    sources: { c: { content: fs.readFileSync(path.join(__dirname, 'SalinityInsurance.sol'), 'utf8') } },
    settings: { evmVersion: 'paris', outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } } },
  })));
  assert(!(out.errors || []).some(e => e.severity === 'error'), JSON.stringify(out.errors));
  const art = out.contracts.c.SalinityInsurance;
  const provider = new ethers.BrowserProvider(ganache.provider({ logging: { quiet: true } }), undefined, { cacheTimeout: -1 });
  const insurer = await provider.getSigner(0), oracle = await provider.getSigner(1);
  const c = await new ethers.ContractFactory(art.abi, art.evm.bytecode.object, insurer).deploy(oracle.address);
  await c.waitForDeployment();
  const id = ethers.encodeBytes32String, o = c.connect(oracle);
  const send = async p => (await p).wait();
  const fail = p => assert.rejects(async () => send(p));
  const T = 60000000n;

  await send(c.createPolicy(id('P1'), id('htx'), id('tram'), id('DX26'), id('dk'), T, 350, 600));
  await fail(c.createPolicy(id('P2'), id('htx'), id('tram'), id('DX26'), id('dk'), T, 350, 600)); // trùng vụ
  await fail(o.createPolicy(id('P3'), id('x'), id('y'), id('z'), id('dk'), T, 350, 600));         // sai quyền
  for (const [s, tien] of [[349, 0n], [350, 0n], [360, 2400000n], [475, 30000000n], [490, 33600000n], [600, T], [710, T]])
    assert.strictEqual(await c.entitlement(id('P1'), s), tien);

  await send(o.submitIndex(id('P1'), id('r1'), 475));
  await fail(o.submitIndex(id('P1'), id('r1'), 600));           // bản tin trùng
  await fail(c.submitIndex(id('P1'), id('r2'), 600));           // không phải oracle
  await send(o.submitIndex(id('P1'), id('r2'), 475));           // cùng mức: không chi thêm
  assert.strictEqual(await c.payouts(id('P1'), id('r2')), 0n);
  await send(o.submitIndex(id('P1'), id('r3'), 710));
  assert.strictEqual(await c.payouts(id('P1'), id('r3')), 30000000n);
  await send(o.submitIndex(id('P1'), id('r4'), 100));           // giảm: không thu hồi
  assert.strictEqual((await c.policies(id('P1'))).paid, T);
  await send(o.markPending(id('P1'), id('r5')));
  await send(c.confirmBank(id('P1'), id('r1'), id('FT1')));
  await fail(c.confirmBank(id('P1'), id('r1'), id('FT2')));      // xác nhận hai lần
  await fail(c.confirmBank(id('P1'), id('r3'), id('FT1')));      // dùng lại mã ngân hàng

  await send(c.createPolicy(id('SD'), id('htx2'), id('sondoc'), id('DX26'), id('dk'), T, 1360, 1610));
  for (const [s, tien] of [[1360, 0n], [1400, 9600000n], [1485, 30000000n], [1550, 45600000n], [1610, T]])
    assert.strictEqual(await c.entitlement(id('SD'), s), tien);
  console.log('SalinityInsurance: tất cả kiểm tra đều đạt');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

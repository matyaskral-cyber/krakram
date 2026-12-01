// Matice QR kódu (nejvyšší oprava chyb, aby unesl znak uprostřed) jako JSON.
import qrcode from "qrcode-generator";
const q = qrcode(0, "H"); q.addData(process.argv[2]); q.make();
const n = q.getModuleCount();
console.log(JSON.stringify(Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => (q.isDark(y, x) ? 1 : 0)))));

import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
const source=new URL("../ops/production-baseline/kol-schema-20261122.sql",import.meta.url);
const pinned="d5740eef4fa6bc8f76602900d22e6f856827ec308459c82a0175fc1ce87a6d7d";
const digest=createHash("sha256").update(readFileSync(source)).digest("hex");
if(digest!==pinned){
 console.error("KÖL immutable production baseline: FAIL (SHA-256 mismatch)");
 process.exitCode=1;
}else{
 console.log("KÖL immutable production baseline: PASS ("+pinned+")");
}

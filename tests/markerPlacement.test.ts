import { resolveAndCoarsenLocation, reverseLookupCameraLocation } from "../src/data/worldRegions";

const refs = [
  { name: "Kuala Lumpur", lat: 3.139, lon: 101.687, expectCountry: "Malaysia" },
  { name: "Putrajaya", lat: 2.9264, lon: 101.6964, expectCountry: "Malaysia" },
  { name: "Penang", lat: 5.4164, lon: 100.3327, expectCountry: "Malaysia" },
  { name: "Johor Bahru", lat: 1.4927, lon: 103.7414, expectCountry: "Malaysia" },
  { name: "Singapore", lat: 1.352, lon: 103.820, expectCountry: "Singapore" },
  { name: "Bangkok", lat: 13.756, lon: 100.502, expectCountry: "Thailand" },
  { name: "Jakarta", lat: -6.200, lon: 106.816, expectCountry: "Indonesia" },
];

console.log("=== BUG 5: marker placement verification ===");
let pass = 0;
let fail = 0;
for (const ref of refs) {
  const coarse = resolveAndCoarsenLocation(ref.lat, ref.lon, ref.name);
  const bc = reverseLookupCameraLocation(coarse.coarseLon, coarse.coarseLat, 4.5);
  const ok = bc.country === ref.expectCountry;
  if (ok) pass++; else fail++;
  console.log(
    (ok ? "PASS" : "FAIL") + " " + ref.name +
    ": coarse=(" + coarse.country + "/" + coarse.state + ")" +
    " coarsePoint=(" + coarse.coarseLat + "," + coarse.coarseLon + ")" +
    " breadcrumb=(" + bc.country + "/" + bc.state + ")" +
    " distance from origin: " +
    Math.sqrt(Math.pow(coarse.coarseLat - ref.lat, 2) + Math.pow(coarse.coarseLon - ref.lon, 2)).toFixed(2) + " deg"
  );
}
console.log("\n" + pass + " passed, " + fail + " failed");
if (fail > 0) process.exit(1);
console.log("ALL MARKER PLACEMENT TESTS PASSED");

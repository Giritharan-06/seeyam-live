const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const project = process.cwd();
const surface = path.basename(project);
if (!["public", "admin", "marketing"].includes(surface) || path.dirname(project) !== path.join(root, "apps"))
  throw new Error("Run from a SEEYAM app workspace.");
const source = path.join(root, "public");
const target = path.join(project, "public");
if (!fs.existsSync(target) || fs.realpathSync(target) !== fs.realpathSync(source)) {
  fs.cpSync(source, target, {recursive:true});
}

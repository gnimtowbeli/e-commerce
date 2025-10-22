import { exec } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqlFile = path.join(__dirname, "createTable.sql");
const psqlPath = "\"C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe\"";

const command = `${psqlPath} -U postgres -d assime -f "${sqlFile}"`;

exec(command, (error, stdout, stderr) => {
  if (error) {
    console.error(`❌ Erreur : ${error.message}`);
    return;
  }
  if (stderr) console.error(stderr);
  console.log(stdout);
});

// Copia as demos das NUIs do repositório cloud-qbox para demos/.
// Uso: node atualizar-demos.mjs [caminho do cloud-qbox]   (padrão: ../cloud-qbox)
// Os tablets (React) são compilados antes; as outras NUIs são HTML puro e vão como estão.
// Fora do jogo cada NUI usa os próprios dados de exemplo, então nada do servidor (Lua) vem junto.
import { cpSync, existsSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const qbox = resolve(process.argv[2] ?? '../cloud-qbox');
const res = join(qbox, 'Qbox/overlay/resources/[cloud]');
if (!existsSync(res)) {
  console.error(`Não achei ${res}. Passe o caminho do cloud-qbox: node atualizar-demos.mjs C:/caminho/cloud-qbox`);
  process.exit(1);
}

const demos = [
  { id: 'tablet-faccao', dir: 'cloud_tablet_faccao/web', build: true },
  { id: 'tablet-policia', dir: 'cloud_tablet_policia/web', build: true },
  { id: 'spawn', dir: 'cloud_spawn/html' },
  { id: 'banco', dir: 'cloud_banco/html' },
  { id: 'concessionaria', dir: 'cloud_concessionaria/html' },
  { id: 'acao', dir: 'cloud_acao/html' },
  { id: 'party', dir: 'cloud_party/html' },
];

for (const d of demos) {
  let src = join(res, d.dir);
  if (d.build) {
    console.log(`> build ${d.id}`);
    execSync('npm run build', { cwd: src, stdio: 'inherit' });
    src = join(src, 'build');
  }
  const dest = join('demos', d.id);
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true });
  console.log(`ok ${d.id}`);
}
console.log('\nDemos atualizadas. Confira com: python -m http.server 8000 (http://localhost:8000/demos/)');

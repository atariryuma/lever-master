// 学校のアカウントの Apps Script（gas-school/）が、外のサービスにつながっていないことを確かめる
// （2026-11-16 の持ち主の判断。ops-monitor への報告は 2026-11-19 に外した）
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'gas-school';

describe('gas-school: 外のサービスにつながない', () => {
    // 手書きで管理するファイル（index.html は生成物で、git に入れない）
    const files = readdirSync(DIR).filter(f => f.endsWith('.js') || f.endsWith('.gs'));

    it('手書きの .js は Code.js だけ（報告のファイルが戻っていない）', () => {
        expect(files).toEqual(['Code.js']);
    });

    it('UrlFetchApp も ops-monitor への報告も使わない', () => {
        for (const f of files) {
            const src = readFileSync(join(DIR, f), 'utf8');
            expect(src).not.toMatch(/UrlFetchApp/);
            expect(src).not.toMatch(/opsReport_|opsGuard_|OPS_REPORT/);
        }
    });

    it('外への接続の権限（script.external_request）を求めない', () => {
        const manifest = readFileSync(join(DIR, 'appsscript.json'), 'utf8');
        expect(manifest).not.toMatch(/external_request/);
    });
});

describe('公開範囲', () => {
    const access = dir => JSON.parse(readFileSync(join(dir, 'appsscript.json'), 'utf8')).webapp;

    it('学校版は学校のアカウントの人だけ、だれでも版はログイン不要', () => {
        expect(access('gas-school')).toEqual({ executeAs: 'USER_DEPLOYING', access: 'DOMAIN' });
        expect(access('gas-public')).toEqual({ executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' });
    });

    it('だれでも版も、外のサービスへの権限を求めない', () => {
        expect(readFileSync('gas-public/appsscript.json', 'utf8')).not.toMatch(/oauthScopes|external_request/);
    });
});

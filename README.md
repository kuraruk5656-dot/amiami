# あみあみ - 編み物カウンター＆プロジェクト管理 (Node.js / PWA)

スマホ画面に最適化した編み物カウンター・プロジェクト管理・編み図・カレンダー日記・毛糸ストック Web アプリです。

## 起動方法（Node.js）

### 1. かんたん起動（Windows）
フォルダ内の `start.bat` をダブルクリックすると、Node.js サーバーが起動します。

### 2. コマンドから起動
```powershell
npm start
```
または
```powershell
node server.mjs
```
起動後に表示される URL にアクセスしてください：
- PC ブラウザ: `http://localhost:3000/`
- 同じ Wi-Fi 上の iPhone: `http://<PCのIPアドレス>:3000/`

## データの保存先
アプリ上の変更（段数カウント、プロジェクト、編み図、日記、毛糸ストック）は、自動的に以下のファイルへ保存されます。PC と iPhone で同じデータが共有されます。

- `data/amiami-data.json`

## 開発モード
UI を編集しながら開発する場合は以下を使用します：
```powershell
npm run dev
```
編集後に本番用ファイルを更新するには：
```powershell
npm run build
```

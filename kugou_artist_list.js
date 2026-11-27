"use strict";
// 按歌手抓酷狗曲库（分页 3 页 ×50），过滤 DJ/Speed/翻唱变体，输出下载清单
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const md5 = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex");
const dev = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".kugou-downloader-device.json"), "utf8"));

function search(kw, page, pagesize) {
  const p = { bitrate: 0, clienttime: Date.now(), clientver: 2000, dfid: "-", inputtype: 0,
    iscorrection: 1, keyword: kw, mid: dev.mid, page, pagesize, platform: "WebFilter",
    privilege_filter: 0, srcappid: 2919, token: "", userid: 0, uuid: String(Date.now()), appid: 1014 };
  const ps = Object.keys(p).map(k => `${k}=${p[k]}`).sort().join("");
  p.signature = md5(`NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt${ps}NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt`);
  const qs = new URLSearchParams(Object.entries(p).map(([k, v]) => [k, String(v)]));
  const out = execFileSync("curl", ["-sS", "--max-time", "30",
    "-H", "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "-H", "Referer: https://www.kugou.com/",
    `https://complexsearch.kugou.com/v2/search/song?${qs}`], { maxBuffer: 20 * 1024 * 1024 }).toString();
  return (JSON.parse(out).data || {}).lists || [];
}
const BAD = /(DJ|Speed ?up|1\.1x|抖音|remix|Remix|翻唱|cover|伴奏|instrumental|铃声|片段|live版)/i;
const ARTISTS = [
  { name: "郑润泽", kw: ["郑润泽"], out: "artist-zhengruenze" },
  { name: "蛋堡", kw: ["蛋堡", "Soft Lipa"], out: "artist-danbao" },
  { name: "马思唯", kw: ["马思唯", "Masiwei"], out: "artist-masiwei" },
  { name: "国蛋", kw: ["国蛋", "GorDoN"], out: "artist-guodan" },
];
const OUT = "/Users/tommydu/Documents/automatic downloading music/playlist-exports";
(async () => {
for (const a of ARTISTS) {
  const seen = new Map();
  for (const kw of a.kw) {
    for (let page = 1; page <= 3; page++) {
      let lists = [];
      try { lists = search(kw, page, 50); } catch (e) { console.log("搜索失败", kw, page, e.message.slice(0, 50)); }
      if (!lists.length) break;
      for (const r of lists) {
        const singer = String(r.SingerName || "");
        if (!singer.includes(a.name)) continue;
        const song = String(r.SongName || r.name || "").trim();
        if (!song || BAD.test(song)) continue;
        const key = song.normalize("NFKC").toLowerCase().replace(/[\s.,!?()[\]\-_~*'“”&:：·～，。！？（）《》]+/g, "");
        if (seen.has(key)) continue;
        seen.set(key, { title: song, artist: a.name, sq: r.SQPrivilege === 0 });
      }
      if (lists.length < 50) break;
      await new Promise(r => setTimeout(r, 1500));
    }
  }
  const list = [...seen.values()].map(({ title, artist }) => ({ title, artist }));
  fs.writeFileSync(path.join(OUT, `${a.out}.json`), JSON.stringify(list, null, 1));
  console.log(`${a.name}: ${list.length} 首 → ${a.out}.json`);
}
})();

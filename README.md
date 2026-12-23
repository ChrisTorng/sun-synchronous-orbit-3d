# 晨昏太陽同步軌道 · 3D 幾何實驗室

這是一個專為理解晨昏太陽同步軌道（Dawn–Dusk Sun-Synchronous Orbit）而設計的**互動式幾何示意網站**，不是實際衛星追蹤器。

## 網站與憑證

本專案已使用 GitHub Pages 的 GitHub Actions 發布，無需 Vercel。自訂網域：

- https://sun-synchronous-orbit-3d.christorng.idv.tw/
- [GitHub Pages 設定](https://github.com/ChrisTorng/sun-synchronous-orbit-3d/settings/pages)

Cloudflare DNS 設定為 `CNAME sun-synchronous-orbit-3d.christorng.idv.tw → christorng.github.io`，並採用 DNS only，以便 GitHub 簽發憑證。新自訂網域即使部署工作流程成功，也可能尚未取得 TLS 憑證；這時 GitHub Pages API 的 `https_certificate` 可能是 `null`，`https_enforced` 則是 `false`。請勿忽略瀏覽器的憑證警告。

若 HTTPS 仍未可用，到 **Settings → Pages → Custom domain** 檢查並重新儲存該網域，讓 GitHub 嘗試簽發憑證；待憑證完成後，勾選 **Enforce HTTPS**。工作流程會嘗試在憑證已核准時啟用 HTTPS，但 GitHub 可能要求儲存庫管理權限，這項操作無法保證由工作流程完成。

## 手機使用方式

- **直向**：上方固定顯示完整 3D 地球，下方直接提供四個軌道模式與高度滑桿。
- **橫向**：左側顯示 3D 地球，右側顯示四個模式與高度滑桿。
- **進階設定**：日期、動畫、精細 LTAN、傾角與圖層預設收合。
- **視角**：重設視角、正對太陽看、側面看；可拖曳旋轉、縮放，但不能平移到畫面外。
- **日照視覺化**：軌道不會進入本影時不顯示大型陰影錐，避免遮蔽地球。

## 互動方式

- 使用滑鼠拖曳旋轉地球與軌道、滾輪縮放。
- 點選 06:00、10:30、12:00、18:00 比較不同軌道相對於太陽的方向。
- 調整高度，觀察地球／軌道半徑的真實比例，以及不受地球本影影響所需的太陽 β 角。
- 調整一年中的日期，觀察地軸傾斜導致的季節性日照差異。
- 播放衛星沿軌道繞行（示意加速），並顯示衛星目前在陽光或地球陰影內。
- 開啟「疊加其他軌道」，比較相同傾角、不同 LTAN 的軌道。
- 「自訂軌道傾角」允許離開太陽同步條件，探索不同幾何。

## 尺寸與物理假設

- 地球半徑採用 **6,371 km**，球體與軌道的空間半徑按相同尺度建模。
- 紅／黃色軌道分別標示**本影／日照**，地球陰影也在相同空間尺度下繪製。
- 衛星點、太陽光箭頭與線條寬度是刻意放大的介面標記；太陽距離與直徑未依比例顯示。
- 地球本影顯示採錐狀近似，長度與太陽視大小有關。衛星是否進入本影，為簡化計算使用**太陽光平行、地球陰影圓柱**條件；低軌時與真實錐狀本影差異相對小，但不是精密星曆解。
- 使用圓形兩體軌道、重力參數 `398600.4418 km³/s²`。
- 太陽同步傾角依地球 `J2 = 1.08262668 × 10⁻³` 一階節點歲差近似解：
  `Ω̇ = -3/2 × J2 × n × (R/a)² × cos(i)`，目標 `Ω̇ = 2π / (365.2422 × 86400)`。
- 太陽位置用黃赤交角 23.43928° 和均勻視黃經近似；春分近似在一年中的第 80 天。
- 軌道升交點赤經 RAAN 隨全年均速進動；並沒有強迫其與真太陽赤經完全重合。對 LTAN 的選用是**平均太陽時間的近似**，並非精密時角計算。
- 不模擬離心率、歲差高階項、真太陽橢圓軌道、月地擾動、重力場細節、地球大氣消光、半影和碰撞風險。

## 核心幾何

太陽 β 角定義為**太陽方向與軌道平面之間的夾角**，不是軌道傾角 `i`。理想的「正對太陽」軌道平面對應 `|β| = 90°`。

在圓軌道、平行太陽光下，只要 `|β| ≥ asin(R/(R+h))`，就不進入地球陰影。

晨昏 SSO（06:00/18:00）接近這個理想情況，但實際在約 550 km 的 SSO 傾角約 97.6°，加上太陽季節性赤緯變化，**全年不一定保持 |β| = 90°，也不保證全程日照**。

## 技術

純靜態 HTML、CSS、JavaScript、Three.js 0.169；不需要後端、登入或 API 金鑰。以 GitHub Actions 部署至 GitHub Pages。

## License

The original software and documentation authored for this repository are licensed under the [MIT License](LICENSE). Third-party code, dependencies, models, datasets, taxonomic data, images, media, tutorial materials, and other content retain their own licenses and are not relicensed by this notice. User content, private records, credentials and personal data are not included in this license grant.

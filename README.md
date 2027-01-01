# 我们的家 · 浏览器装修公开体验版

空房初始方案，个人物品与布局不随页面发布。30个建筑空间、8个庭院地块，191个许可筛选后的可摆放资源（100 CC0、3 CC-BY、88原生手绘组）；资源署名见 ATTRIBUTION.md。禁止或来源不清的资产文件和旧图鉴未包含。

- 浏览器本地 IndexedDB 保存室内与庭院，每个人/设备的存档独立，不同步给他人。保存后正常刷新或重新打开同一网站可恢复；清除浏览器网站数据或换设备前请导出JSON，在另一设备导入。
- 手机支持触控、截图可长按保存或通过系统分享；桌面可下载PNG。墙地材试色只在本次打开有效，尚未纳入布局存档。
- 保留原建筑的相对模型，但去除实际地址、来源、精确地理坐标及原家庭布置。日照采用泛化参考位置生成相对方向，而非真实宅址；该网页不保证房屋形状匿名。新远景为AI生成并非真实所在地照片。
- GitHub Pages静态入口 index.html；无服务器保存API、账号、共同编辑、收费服务或自动外部上传。公开托管意味着链接或仓库可被他人访问。

## Mobile entry
The small index waits for verified and versioned public startup chunks, then builds the scene once. On mobile, basic building and coarse objects start first; use “当前漫游区高清” in walk mode to progressively load current-area details and textures. A failed download can be retried; saving is gated until the original hydration and persistence initialization are ready. Desktop keeps the original orbit/full detail queue. Public static files may be cached by version; browser layouts continue to use the existing persistence adapter. No promise of initial offline availability.

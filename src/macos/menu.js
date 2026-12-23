function menu(){
 pop('小猫记得','<div class="menu"><button onclick="shut();listView(\'notes\')">全部随笔 '+I('right')+'</button><button onclick="allExportMenu()">导出全部 '+I('down')+'</button><button onclick="info()">快捷键和统计说明 '+I('right')+'</button><button onclick="shut();host(\'folder\')">打开本地数据文件夹 '+I('file')+'</button></div><p class="minor">记录和附件自动保存在这台 Mac 上。</p>')
}
function info(){
 pop('使用说明','<p>'+esc(hotkey||'快捷键被占用，请使用菜单栏')+'　唤起今日随笔<br>⌘ K　搜索　　Esc　收起<br>回车保存，Shift + 回车换行。</p><p>按住收起的小猫标签可以上下拖动，也可以拖到另一侧。悬停或点击可展开。点击其他窗口自动收起，点图钉可保持展开。点击台历按钮切换双页，日期旁的箭头可切换日期。</p><p>完成数按实际完成日期统计，色阶为 0、1、2、3、4 件及以上。按期率按计划日统计，提前或当天完成算按期。月度完成率包含本月全部计划。</p><p>点 # 给随笔添加标签。点已有标签，或在「全部随笔」中筛选同一主题。</p><p>按住待办左侧把手拖动排序。点击附件可另存副本。</p>')
}

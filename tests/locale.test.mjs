import test from 'node:test';
import assert from 'node:assert/strict';
import { createUiHarness } from './ui-harness.mjs';

test('The editor owns its language across initialization and theme changes', async () => {
  for (const language of ['en-US', 'zh-CN', 'ja-JP']) {
    const ui = await createUiHarness('panel', { language });
    const url = new URL(ui.frame.src);
    assert.equal(url.searchParams.has('locale'), false);
    ui.frame.emit('load');
    ui.editor({ type: 'op-bridge/listening' });
    ui.editor({ type: 'op-bridge/ready', generation: 1, revision: 0 });
    ui.systemTheme(true);
    assert.equal(ui.navigation.length, 1);
    assert.ok(ui.editorMessages.every(m => m.type !== 'op-bridge/locale' && !('locale' in m)));
  }
});

test('Panel labels follow browser language with English fallback', async () => {
  for (const [language, chinese] of [['zh-Hans', true], ['en-GB', false], ['de', false]]) {
    const ui = await createUiHarness('panel', { language });
    assert.equal(ui.root.lang, chinese ? 'zh-CN' : 'en');
    assert.equal(ui.element('save-as').textContent, chinese ? '另存为' : 'Save as');
    ui.editor({ type: 'op-bridge/ready', generation: 1, revision: 0 });
    assert.equal(ui.element('status').textContent, chinese ? '画布已连接' : 'Connected');
    ui.state('renderSelection({count:1, nodeIds:["a"], nodes:[{name:"Home"}]})');
    assert.equal(ui.element('selection-label').textContent, chinese ? '已选 1 个元素 · Home' : '1 selected · Home');
    ui.editor({ type: 'op-bridge/dirty-changed', generation: 1, revision: 1, dirty: true });
    assert.equal(ui.element('status').textContent, chinese ? '未保存' : 'Unsaved');
  }
});

# WORDCARD 词典导入格式说明

你可以用三种格式把词典做成单词卡。**最简单的一行一个单词就能导入**，释义、音标、例句可以之后再补。

在应用里打开 **Settings → Data → 导入词典** 即可使用。

---

## 格式一：纯文本（最省事）

一个单词一行。可选 `|` 分隔中文释义。

```text
ephemeral | 短暂的；转瞬即逝的
ubiquitous | 无处不在的
meticulous | 一丝不苟的
paradigm
rigorous
```

- 只有英文单词也能导入，卡片正面会正常显示，背面提示“只有单词，暂无释义”。
- 之后点击卡片背面的铅笔图标即可补全资料。

---

## 格式二：CSV（推荐，资料最全）

列顺序固定如下；**首行表头可以省略**，程序会自动识别。

```csv
word,phonetic,part_of_speech,definition_zh,definition_en,collocations,example_en,example_zh,decks
ephemeral,/ɪˈfemərəl/,adj.,短暂的；转瞬即逝的,Lasting for a very short time.,"ephemeral nature; ephemeral trend","Fame in the digital age is often ephemeral.","数字时代的名声往往转瞬即逝。","Academic English,GRE Vocabulary"
```

| 列 | 字段 | 必填 | 说明 |
|---|---|---|---|
| 1 | `word` | ✅ | 英文单词，唯一；重复会自动跳过 |
| 2 | `phonetic` | | 音标，例如 `/ɪˈfemərəl/` |
| 3 | `part_of_speech` | | `n.` / `v.` / `adj.` / `adv.` 等 |
| 4 | `definition_zh` | | 中文释义 |
| 5 | `definition_en` | | 英文释义 |
| 6 | `collocations` | | 常用搭配，用 `;` 或 `|` 分隔多个 |
| 7 | `example_en` | | 英文例句；多句用换行，CSV 里需用引号包裹 |
| 8 | `example_zh` | | 中文翻译，与例句**逐行对应** |
| 9 | `decks` | | 词汇集名称，多个用 `,` 分隔；不存在会自动创建 |

CSV 可用 Excel / WPS / Numbers 编辑。导入弹窗里可以下载 CSV 模板。

---

## 格式三：JSON（最完整，适合程序导出）

支持顶层数组，或 `{ "words": [...] }`。

```json
[
  {
    "word": "ephemeral",
    "phonetic": "/ɪˈfemərəl/",
    "part_of_speech": "adj.",
    "definition_zh": "短暂的；转瞬即逝的",
    "definition_en": "Lasting for a very short time.",
    "collocations": ["ephemeral nature", "ephemeral trend"],
    "examples": [
      { "en": "Fame in the digital age is often ephemeral.", "zh": "数字时代的名声往往转瞬即逝。" }
    ],
    "decks": ["Academic English", "GRE Vocabulary"]
  }
]
```

兼容别名：

| 标准字段 | 可识别的别名 |
|---|---|
| `word` | `term` |
| `phonetic` | `ipa` |
| `part_of_speech` | `pos` |
| `definition_zh` | `zh` |
| `definition_en` | `en` |
| `collocations` | 数组或 `;` 分隔字符串 |
| `examples` | 数组 `{en, zh}`，也可用 `example_en` / `example_zh` |
| `decks` | 数组或逗号分隔字符串 |

导入弹窗里可以下载 JSON 模板，也可以在 **Settings → 备份 JSON** 导出当前完整数据再导入。

---

## 导入规则

1. **自动去重**：与词库中已有单词大小写不敏感地比较，重复的直接跳过，不会覆盖原有资料。
2. **状态默认 Active**：导入的词都进入 Desk，等待你判断。
3. **Deck 自动创建**：`decks` 列里写了不存在的词汇集名称时会自动创建。
4. **重复词报告**：导入完成后会显示「新增 N 个 / 跳过重复 M 个 / 错误 K 个」。
5. **数据安全**：导入只新增，不会删除或修改已有单词；学习历史不受影响。

---

## 常见来源怎么整理

- **论文里摘的生词**：直接一列单词贴进纯文本即可。
- **Anki 导出**：导出为 CSV 后按上面列顺序调整；Anki 的 `<br>` 分隔例句需先换成换行。
- **自己整理的 Excel**：按列顺序排好另存为 CSV（UTF-8），首行保留或删掉表头都可以。
- **在线词典 API / AI 生成**：让它输出上面的 JSON 结构，然后整段粘贴。

如果需要支持你手头特定的词典格式，把一小段样例发给我，我可以加一个专用解析器。

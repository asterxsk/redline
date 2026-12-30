"""Export the same SVG paths used by the Windows app for the demo's Canvas renderer."""
import json
import sys
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "scripts"))
from gen_icons import SVG


def geometry(svg):
    root = ElementTree.fromstring(svg)
    _, _, w, h = map(float, root.attrib["viewBox"].split())
    paths = []

    def visit(node, rule="nonzero"):
        if node.tag.split("}")[-1] == "defs":
            return
        rule = node.get("fill-rule", rule)
        if "d" in node.attrib:
            paths.append([node.attrib["d"], rule])
        for child in node:
            visit(child, rule)

    visit(root)
    return [w, h, paths]


if __name__ == "__main__":
    data = {name: geometry(svg) for name, svg in SVG.items()}
    (HERE / "icons.js").write_text(
        "// Generated from scripts/gen_icons.py by demo/export_icons.py.\n"
        "const redlineIcons = " + json.dumps(data, indent=2) + ";\n",
        encoding="utf-8",
    )

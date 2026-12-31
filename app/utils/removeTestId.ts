import { NodeTypes, type RootNode, type TemplateChildNode } from "@vue/compiler-core"

/**
 * Removes the `data-testid` attribute from the virtual DOM tree, both static and bound
 * (`:data-testid`).
 *
 * @param node - Tree node
 */
export default function (node: RootNode | TemplateChildNode) {
  if (node.type === NodeTypes.ELEMENT) {
    node.props = node.props.filter((prop) =>
      prop.type === NodeTypes.ATTRIBUTE
        ? prop.name !== "data-testid"
        : prop.arg?.type !== NodeTypes.SIMPLE_EXPRESSION || prop.arg.content !== "data-testid",
    )
  }
}

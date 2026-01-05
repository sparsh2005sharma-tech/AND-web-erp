/**
 * TreeView Component
 * Hierarchical tree view implementation using MUI X Tree View.
 * Custom styled tree items with expand/collapse icons.
 * Supports nested structures with indentation and custom styling.
 * Currently commented out - may be used for navigation or data hierarchy.
 */

// import * as React from 'react';
// import IndeterminateCheckBoxRoundedIcon from '@mui/icons-material/IndeterminateCheckBoxRounded';
// import DisabledByDefaultRoundedIcon from '@mui/icons-material/DisabledByDefaultRounded';
// import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
// import { styled, alpha } from '@mui/material/styles';
// import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
// import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';

// const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
//   [`& .${treeItemClasses.content}`]: {
//     padding: theme.spacing(0.5, 1),
//     margin: theme.spacing(0.2, 0),
//   },
//   [`& .${treeItemClasses.iconContainer}`]: {
//     '& .close': {
//       opacity: 0.3,
//     },
//   },
//   [`& .${treeItemClasses.groupTransition}`]: {
//     marginLeft: 15,
//     paddingLeft: 18,
//     borderLeft: `1px dashed ${alpha(theme.palette.text.primary, 0.4)}`,
//   },
// }));

// function ExpandIcon(props) {
//   return <AddBoxRoundedIcon {...props} sx={{ opacity: 0.8 }} />;
// }

// function CollapseIcon(props) {
//   return <IndeterminateCheckBoxRoundedIcon {...props} sx={{ opacity: 0.8 }} />;
// }

// function EndIcon(props) {
//   return <DisabledByDefaultRoundedIcon {...props} sx={{ opacity: 0.3 }} />;
// }

// export default function BorderedTreeView() {
//   return (
//     <SimpleTreeView
//       aria-label="customized"
//       defaultExpandedItems={['1', '3']}
//       slots={{
//         expandIcon: ExpandIcon,
//         collapseIcon: CollapseIcon,
//         endIcon: EndIcon,
//       }}
//       sx={{ overflowX: 'hidden', minHeight: 270, flexGrow: 1, maxWidth: 300 }}
//     >
//       <CustomTreeItem itemId="1" label="Main">
//         <CustomTreeItem itemId="2" label="Hello" />
//         <CustomTreeItem itemId="3" label="Subtree with children">
//           <CustomTreeItem itemId="6" label="Hello" />
//           <CustomTreeItem itemId="7" label="Sub-subtree with children">
//             <CustomTreeItem itemId="9" label="Child 1" />
//             <CustomTreeItem itemId="10" label="Child 2" />
//             <CustomTreeItem itemId="11" label="Child 3" />
//           </CustomTreeItem>
//           <CustomTreeItem itemId="8" label="Hello" />
//         </CustomTreeItem>
//         <CustomTreeItem itemId="4" label="World" />
//         <CustomTreeItem itemId="5" label="Something something" />
//       </CustomTreeItem>
//     </SimpleTreeView>
//   );
// }

import * as React from "react";
import IndeterminateCheckBoxRoundedIcon from "@mui/icons-material/IndeterminateCheckBoxRounded";
import DisabledByDefaultRoundedIcon from "@mui/icons-material/DisabledByDefaultRounded";
import AddBoxRoundedIcon from "@mui/icons-material/AddBoxRounded";
import { styled, alpha } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem, treeItemClasses } from "@mui/x-tree-view/TreeItem";

// ----------- Styled Tree Item -----------

const LargeIcon = styled("span")(({ theme }) => ({
  "& svg": {
    fontSize: 18, // 👈 Increase size here
  },
}));

const CustomTreeItem = styled(TreeItem)(({ theme }) => ({
  [`& .${treeItemClasses.content}`]: {
    padding: theme.spacing(0.5, 1),
    margin: theme.spacing(0.2, 0),
  },
  [`& .${treeItemClasses.iconContainer}`]: {
    "& .close": {
      opacity: 0.3,
    },
  },
  [`& .${treeItemClasses.groupTransition}`]: {
    marginLeft: 15,
    paddingLeft: 18,
    borderLeft: `1px dashed ${alpha(theme.palette.text.primary, 0.4)}`,
  },
}));

// ----------- Icon Components -----------
function ExpandIcon(props) {
  return (
    <LargeIcon>
      <AddBoxRoundedIcon {...props} sx={{ opacity: 0.8 }} />
    </LargeIcon>
  );
}

function CollapseIcon(props) {
  return (
    <LargeIcon>
      <IndeterminateCheckBoxRoundedIcon {...props} sx={{ opacity: 0.8 }} />
    </LargeIcon>
  );
}

function EndIcon(props) {
  return (
    <LargeIcon>
      <DisabledByDefaultRoundedIcon {...props} sx={{ opacity: 0.3 }} />
    </LargeIcon>
  );
}

// ----------- Build Tree from Flat Data -----------
const buildTree = (data) => {
  const map = {};
  const roots = [];

  data.forEach((item) => {
    map[item.groupId] = { ...item, children: [] };
  });

  data.forEach((item) => {
    if (item.parentGroupId && map[item.parentGroupId]) {
      map[item.parentGroupId].children.push(map[item.groupId]);
    } else {
      roots.push(map[item.groupId]);
    }
  });

  return roots;
};

// ----------- Render Tree Items Recursively -----------
const levelColors = ["#4237D5", "#EE3B2F", "#00A04D", "#009AA7", "#FFB900"]; // You can expand this

const renderTreeItems = (nodes, level = 0) =>
  nodes.map((node) => {
    const isLeaf = !node.children || node.children.length === 0;
    const textColor = isLeaf ? "#000" : levelColors[level] || "#000";

    return (
      <CustomTreeItem
        key={node.groupId}
        itemId={String(node.groupId)}
        label={<span style={{ color: textColor }}>{node.groupName}</span>}
      >
        {!isLeaf && renderTreeItems(node.children, level + 1)}
      </CustomTreeItem>
    );
  });

// ----------- Your Group Data -----------
const groupData = [
  {
    groupId: 6,
    groupName: "Boots",
    parentGroupId: 2,
  },
  {
    groupId: 2,
    groupName: "Finished Products",
    parentGroupId: 1,
  },
  {
    groupId: 4,
    groupName: "Leather",
    parentGroupId: 3,
  },
  {
    groupId: 7,
    groupName: "Polyester",
    parentGroupId: 3,
  },
  {
    groupId: 3,
    groupName: "Raw Material",
    parentGroupId: 1,
  },
  {
    groupId: 1,
    groupName: "Primary Group",
    parentGroupId: null,
  },
];

// ----------- Final TreeView Component -----------
export default function BorderedTreeView() {
  const treeData = buildTree(groupData);

  return (
    <SimpleTreeView
      aria-label="group-tree"
      defaultExpandedItems={["1", "3"]}
      slots={{
        expandIcon: ExpandIcon,
        collapseIcon: CollapseIcon,
        endIcon: EndIcon,
      }}
      sx={{ overflowX: "hidden" }}
    >
      {renderTreeItems(treeData)}
    </SimpleTreeView>
  );
}

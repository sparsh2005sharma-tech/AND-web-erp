import {
  AccountBookOutlined,
  ShopOutlined,
  TagsOutlined,
  AppstoreOutlined,
  CrownOutlined,
  PlusOutlined,
  FileTextOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import pathNames from "../utilities/pathNames";
import { NAV_ACTION_TYPE } from "@/utilities/constant";

const menu = {
  id: "menu",
  title: "Menu",
  type: "group",
  children: [
    {
      id: "masters",
      title: "Masters",
      type: "collapse",
      icon: CrownOutlined,
      children: [
        {
          id: "main",
          title: "Main",
          type: "collapse",
          icon: AccountBookOutlined,
          children: [
            {
              id: "users",
              title: "Users",
              type: "item",
              url: pathNames.UserMaster,
              icon: AppstoreOutlined,
            },
            {
              id: "company-master",
              title: "Company",
              type: "item",
              url: pathNames.CompanyMaster,
              icon: AppstoreOutlined,
            },
            {
              id: "fin-year",
              title: "Fin Year",
              type: "item",
              url: pathNames.FinYearMaster,
              icon: AppstoreOutlined,
            },
            {
              id: "user-type",
              title: "User Type",
              type: "item",
              url: pathNames.UserTypeMaster,
              icon: AppstoreOutlined,
            },
            {
              id: "divisions",
              title: "Divisions",
              type: "item",
              url: pathNames.DivisionMaster,
              icon: AppstoreOutlined,
            },
          ],
        },
        {
          id: "account-info",
          title: "Account Info",
          type: "collapse",
          icon: AccountBookOutlined,
          children: [
            {
              id: "state",
              title: "State",
              type: "item",
              url: pathNames.StateMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditState,
                },
              ],
            },
            {
              id: "area",
              title: "Area",
              type: "item",
              url: pathNames.AreaMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditArea,
                },
              ],
            },
            {
              id: "location",
              title: "Location",
              type: "item",
              url: pathNames.LocationMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditLocation,
                },
              ],
            },
            {
              id: "account-group",
              title: "Account Group",
              type: "item",
              url: pathNames.AccountGroupMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditAccountGroup,
                },
              ],
            },
            {
              id: "acc-head",
              title: "Account Head",
              type: "item",
              url: pathNames.AccHeadMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditAccHead,
                },
              ],
            },
            // {
            //   id: "narration",
            //   title: "Narration",
            //   type: "item",
            //   url: pathNames.NarrationMaster,
            //   icon: AppstoreOutlined,
            // },
            // {
            //   id: "cost-center",
            //   title: "Cost Center",
            //   type: "item",
            //   url: pathNames.CostCenterMaster,
            //   icon: AppstoreOutlined,
            // },
            // {
            //   id: "cost-center-group",
            //   title: "Cost Center (Group)",
            //   type: "item",
            //   url: pathNames.CostCenterGroupMaster,
            //   icon: AppstoreOutlined,
            // },
          ],
        },
        {
          id: "product-info",
          title: "Product Info",
          type: "collapse",
          icon: ShopOutlined,
          children: [
            {
              id: "store",
              title: "Store",
              type: "item",
              url: pathNames.StoreMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditStore,
                },
              ],
            },
            {
              id: "uom",
              title: "UOM",
              type: "item",
              url: pathNames.UOMMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditUOM,
                },
              ],
            },
            {
              id: "color",
              title: "Color",
              type: "item",
              url: pathNames.ColorMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditColor,
                },
              ],
            },
            {
              id: "size",
              title: "Size",
              type: "item",
              url: pathNames.SizeMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditSize,
                },
              ],
            },
            {
              id: "currency",
              title: "Currency",
              type: "item",
              url: pathNames.CurrencyMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditCurrency,
                },
              ],
            },
            {
              id: "ddb",
              title: "Duty Drawback",
              type: "item",
              url: pathNames.DDBMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditDDB,
                },
              ],
            },
            {
              id: "gst-cmdt",
              title: "Gst Commodity",
              type: "item",
              url: pathNames.GstCmdtMaster,
              icon: AppstoreOutlined,
              actions: [
                {
                  type: NAV_ACTION_TYPE.LINK,
                  icon: PlusOutlined,
                  url: pathNames.CreateOrEditGstCmdt,
                },
              ],
            },
            {
              id: "cmp-collapse",
              title: "Component",
              type: "collapse",
              icon: AppstoreOutlined,
              children: [
                {
                  id: "cmp-grp",
                  title: "Component Group",
                  type: "item",
                  url: pathNames.CmpGrpMaster,
                  icon: AppstoreOutlined,

                  actions: [
                    {
                      type: NAV_ACTION_TYPE.LINK,
                      icon: PlusOutlined,
                      url: pathNames.CreateOrEditCmpGrp,
                    },
                  ],
                },
                {
                  id: "cmp",
                  title: "Component",
                  type: "item",
                  url: pathNames.ComponentMaster,
                  icon: AppstoreOutlined,
                  actions: [
                    {
                      type: NAV_ACTION_TYPE.LINK,
                      icon: PlusOutlined,
                      url: pathNames.CreateOrEditCmp,
                    },
                  ],
                },
              ],
            },
            {
              id: "prd-collapse",
              title: "Product",
              type: "collapse",
              icon: AppstoreOutlined,
              children: [
                {
                  id: "prd-grp",
                  title: "Product Group",
                  type: "item",
                  url: pathNames.PrdGrpMaster,
                  icon: AppstoreOutlined,
                  actions: [
                    {
                      type: NAV_ACTION_TYPE.LINK,
                      icon: PlusOutlined,
                      url: pathNames.CreateOrEditPrdGrp,
                    },
                  ],
                },
                {
                  id: "prd",
                  title: "Product Master",
                  type: "item",
                  url: pathNames.Product,
                  icon: AppstoreOutlined,
                  actions: [
                    {
                      type: NAV_ACTION_TYPE.LINK,
                      icon: PlusOutlined,
                      url: pathNames.CreateOrEditPrd,
                    },
                  ],
                },
                {
                  id: "prd-opn",
                  title: "Product Opening",
                  type: "item",
                  url: pathNames.ProductOpening,
                  icon: AppstoreOutlined,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "purchase",
      title: "Purchase",
      type: "collapse",
      icon: ShopOutlined,
      children: [
        {
          id: "supplier-price-list",
          title: "Price List (Supplier)",
          type: "item",
          url: pathNames.SupPrList,
          icon: AppstoreOutlined,
          actions: [
            {
              type: NAV_ACTION_TYPE.LINK,
              icon: PlusOutlined,
              url: pathNames.CreateOrEditSupPrList,
            },
          ],
        },
        {
          id: "purchase-order",
          title: "Purchase Order",
          type: "item",
          url: pathNames.PurchaseOrder,
          icon: AppstoreOutlined,
          actions: [
            {
              type: NAV_ACTION_TYPE.LINK,
              icon: PlusOutlined,
              url: pathNames.CreateOrEditPurchaseOrder,
            },
          ],
        },
      ],
    },
    {
      id: "sales",
      title: "Sales",
      type: "collapse",
      icon: TagsOutlined,
      children: [
        {
          id: "customer-price-list",
          title: "Price List (Customer)",
          type: "item",
          url: pathNames.CustomerPriceList,
          icon: AppstoreOutlined,
          actions: [
            {
              type: NAV_ACTION_TYPE.LINK,
              icon: PlusOutlined,
              url: pathNames.CreateOrEditCustomerPriceList,
            },
          ],
        },
      ],
    },
    {
      id: "inout",
      title: "In Out",
      type: "collapse",
      icon: SwapOutlined,
      children: [
        {
          id: "gate-entry",
          title: "Gate Entry",
          type: "item",
          url: pathNames.GateEntry,
          icon: AppstoreOutlined,
          actions: [
            {
              type: NAV_ACTION_TYPE.LINK,
              icon: PlusOutlined,
              url: pathNames.CreateOrEditGateEntry,
            },
          ],
        },
        {
          id: "inward",
          title: "Inward",
          type: "item",
          url: pathNames.Inward,
          icon: AppstoreOutlined,
          actions: [
            {
              type: NAV_ACTION_TYPE.LINK,
              icon: PlusOutlined,
              url: pathNames.CreateOrEditInward,
            },
          ],
        },
      ],
    },
    {
      id: "gst-report",
      title: "GST Report",
      type: "collapse",
      icon: FileTextOutlined,
      children: [
       
       
      ],
    },
  ],
};

const menuItems = {
  items: [menu],
};

export default menuItems;

import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Loadable from "../common/Loadable";
import pathNames from "../utilities/pathNames";

const Layout = Loadable(lazy(() => import("../layout")));
const UserMaster = Loadable(lazy(() => import("../pages/masters/main/users")));
const CreateOrEditUserMaster = Loadable(
  lazy(() => import("../pages/masters/main/users/createOrEdit"))
);
const CompanyMaster = Loadable(
  lazy(() => import("../pages/masters/main/company"))
);
const FinYearMaster = Loadable(
  lazy(() => import("../pages/masters/main/finencialYear"))
);
const UserTypeMaster = Loadable(
  lazy(() => import("../pages/masters/main/userType"))
);
const DivisionMaster = Loadable(
  lazy(() => import("../pages/masters/main/division"))
);
const CreateOrEditDivisionMaster = Loadable(
  lazy(() => import("../pages/masters/main/division/createOrEdit"))
);
const AccountGroupMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/accountGroup"))
);
const CreateOrEditAccountGroup = Loadable(
  lazy(() => import("../pages/masters/accountInfo/accountGroup/createOrEdit"))
);
const AccHeadMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/accHead"))
);
const CreateOrEditAccHead = Loadable(
  lazy(() => import("../pages/masters/accountInfo/accHead/createOrEdit"))
);
const AreaMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/area"))
);
const CreateOrEditArea = Loadable(
  lazy(() => import("../pages/masters/accountInfo/area/createOrEdit"))
);
const StateMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/state"))
);
const CreateOrEditState = Loadable(
  lazy(() => import("../pages/masters/accountInfo/state/createOrEdit"))
);
const LocationMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/location"))
);
const CreateOrEditLocation = Loadable(
  lazy(() => import("../pages/masters/accountInfo/location/createOrEdit"))
);
const NarrationMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/narration"))
);
const CreateOrEditNarration = Loadable(
  lazy(() => import("../pages/masters/accountInfo/narration/createOrEdit"))
);
const CostCenterMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/costCenter"))
);
const CreateOrEditCostCenter = Loadable(
  lazy(() => import("../pages/masters/accountInfo/costCenter/createOrEdit"))
);
const CostCenterGroupMaster = Loadable(
  lazy(() => import("../pages/masters/accountInfo/costCenter/group"))
);
const CreateOrEditCostCenterGroup = Loadable(
  lazy(() =>
    import("../pages/masters/accountInfo/costCenter/group/createOrEdit")
  )
);
const StoreMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/store"))
);
const CreateOrEditStore = Loadable(
  lazy(() => import("../pages/masters/productInfo/store/createOrEdit"))
);
const UOMMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/uom"))
);
const CreateOrEditUOM = Loadable(
  lazy(() => import("../pages/masters/productInfo/uom/createOrEdit"))
);
const ColorMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/color"))
);
const CreateOrEditColor = Loadable(
  lazy(() => import("../pages/masters/productInfo/color/createOrEdit"))
);
const DDBMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/dutyDrawback"))
);
const CreateOrEditDDB = Loadable(
  lazy(() => import("../pages/masters/productInfo/dutyDrawback/createOrEdit"))
);
const SizeMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/size"))
);
const CreateOrEditSize = Loadable(
  lazy(() => import("../pages/masters/productInfo/size/createOrEdit"))
);
const CmpGrpMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/cmpGroup"))
);
const CreateOrEditCmpGrp = Loadable(
  lazy(() => import("../pages/masters/productInfo/cmpGroup/createOrEdit"))
);
const ComponentMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/cmp"))
);
const CreateOrEditCmp = Loadable(
  lazy(() => import("../pages/masters/productInfo/cmp/createOrEdit"))
);
const PrdGrpMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/productGroup"))
);
const CreateOrEditPrdGrp = Loadable(
  lazy(() => import("../pages/masters/productInfo/productGroup/createOrEdit"))
);
const Product = Loadable(
  lazy(() => import("../pages/masters/productInfo/product"))
);
const ProductOpening = Loadable(
  lazy(() => import("../pages/masters/productInfo/product/opening"))
);
const CreateOrEditPrd = Loadable(
  lazy(() => import("../pages/masters/productInfo/product/createOrEdit"))
);
const GstCmdtMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/gstCommodity"))
);
const CreateOrEditGstCmdt = Loadable(
  lazy(() => import("../pages/masters/productInfo/gstCommodity/createOrEdit"))
);
const CurrencyMaster = Loadable(
  lazy(() => import("../pages/masters/productInfo/currency"))
);
const CreateOrEditCurrency = Loadable(
  lazy(() => import("../pages/masters/productInfo/currency/createOrEdit"))
);
const SupPrList = Loadable(
  lazy(() => import("../pages/purchase/supplierPricelist"))
);
const CreateOrEditSupPrList = Loadable(
  lazy(() => import("../pages/purchase/supplierPricelist/createOrEdit"))
);
const PurchaseOrder = Loadable(
  lazy(() => import("../pages/purchase/purchaseOrder"))
);
const CreateOrEditPurchaseOrder = Loadable(
  lazy(() => import("../pages/purchase/purchaseOrder/createOrEdit"))
);
const GateEntry = Loadable(lazy(() => import("../pages/inout/gateEntry")));
const CreateOrEditGateEntry = Loadable(
  lazy(() => import("../pages/inout/gateEntry/createOrEdit"))
);
const Inward = Loadable(lazy(() => import("../pages/inout/inward")));
const CreateOrEditInward = Loadable(
  lazy(() => import("../pages/inout/inward/createOrEdit"))
);
const CustomerPriceList = Loadable(
  lazy(() => import("../pages/sales/priceListCustomer"))
);
const CreateOrEditCustomerPriceList = Loadable(
  lazy(() => import("../pages/sales/priceListCustomer/createOrEdit"))
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route exact path="/" element={<Layout />}>
        <Route path={pathNames.UserMaster} element={<UserMaster />} />
        <Route
          path={pathNames.CreateOrEditUserMaster}
          element={<CreateOrEditUserMaster />}
        />
        <Route path={pathNames.CompanyMaster} element={<CompanyMaster />} />
        <Route path={pathNames.FinYearMaster} element={<FinYearMaster />} />
        <Route path={pathNames.UserTypeMaster} element={<UserTypeMaster />} />
        <Route path={pathNames.DivisionMaster} element={<DivisionMaster />} />
        <Route
          path={pathNames.CreateOrEditDivisionMaster}
          element={<CreateOrEditDivisionMaster />}
        />
        <Route
          path={pathNames.AccountGroupMaster}
          element={<AccountGroupMaster />}
        />
        <Route
          path={pathNames.CreateOrEditAccountGroup}
          element={<CreateOrEditAccountGroup />}
        />
        <Route path={pathNames.AccHeadMaster} element={<AccHeadMaster />} />
        <Route
          path={pathNames.CreateOrEditAccHead}
          element={<CreateOrEditAccHead />}
        />
        <Route path={pathNames.AreaMaster} element={<AreaMaster />} />
        <Route
          path={pathNames.CreateOrEditArea}
          element={<CreateOrEditArea />}
        />
        <Route path={pathNames.StateMaster} element={<StateMaster />} />
        <Route
          path={pathNames.CreateOrEditState}
          element={<CreateOrEditState />}
        />
        <Route path={pathNames.LocationMaster} element={<LocationMaster />} />
        <Route
          path={pathNames.CreateOrEditLocation}
          element={<CreateOrEditLocation />}
        />
        <Route path={pathNames.NarrationMaster} element={<NarrationMaster />} />
        <Route
          path={pathNames.CreateOrEditNarration}
          element={<CreateOrEditNarration />}
        />
        <Route
          path={pathNames.CostCenterMaster}
          element={<CostCenterMaster />}
        />
        <Route
          path={pathNames.CreateOrEditCostCenter}
          element={<CreateOrEditCostCenter />}
        />
        <Route
          path={pathNames.CostCenterGroupMaster}
          element={<CostCenterGroupMaster />}
        />
        <Route
          path={pathNames.CreateOrEditCostCenterGroup}
          element={<CreateOrEditCostCenterGroup />}
        />
        <Route path={pathNames.StoreMaster} element={<StoreMaster />} />
        <Route
          path={pathNames.CreateOrEditStore}
          element={<CreateOrEditStore />}
        />
        <Route path={pathNames.UOMMaster} element={<UOMMaster />} />
        <Route path={pathNames.CreateOrEditUOM} element={<CreateOrEditUOM />} />
        <Route path={pathNames.ColorMaster} element={<ColorMaster />} />
        <Route
          path={pathNames.CreateOrEditColor}
          element={<CreateOrEditColor />}
        />
        <Route path={pathNames.DDBMaster} element={<DDBMaster />} />
        <Route path={pathNames.CreateOrEditDDB} element={<CreateOrEditDDB />} />
        <Route path={pathNames.SizeMaster} element={<SizeMaster />} />
        <Route
          path={pathNames.CreateOrEditSize}
          element={<CreateOrEditSize />}
        />
        <Route path={pathNames.CmpGrpMaster} element={<CmpGrpMaster />} />
        <Route
          path={pathNames.CreateOrEditCmpGrp}
          element={<CreateOrEditCmpGrp />}
        />
        <Route path={pathNames.ComponentMaster} element={<ComponentMaster />} />
        <Route path={pathNames.CreateOrEditCmp} element={<CreateOrEditCmp />} />
        <Route path={pathNames.PrdGrpMaster} element={<PrdGrpMaster />} />
        <Route
          path={pathNames.CreateOrEditPrdGrp}
          element={<CreateOrEditPrdGrp />}
        />
        <Route path={pathNames.Product} element={<Product />} />
        <Route path={pathNames.ProductOpening} element={<ProductOpening />} />
        <Route path={pathNames.CreateOrEditPrd} element={<CreateOrEditPrd />} />
        <Route path={pathNames.GstCmdtMaster} element={<GstCmdtMaster />} />
        <Route
          path={pathNames.CreateOrEditGstCmdt}
          element={<CreateOrEditGstCmdt />}
        />
        <Route path={pathNames.CurrencyMaster} element={<CurrencyMaster />} />
        <Route
          path={pathNames.CreateOrEditCurrency}
          element={<CreateOrEditCurrency />}
        />
        <Route path={pathNames.SupPrList} element={<SupPrList />} />
        <Route
          path={pathNames.CreateOrEditSupPrList}
          element={<CreateOrEditSupPrList />}
        />
        <Route path={pathNames.PurchaseOrder} element={<PurchaseOrder />} />
        <Route
          path={pathNames.CreateOrEditPurchaseOrder}
          element={<CreateOrEditPurchaseOrder />}
        />
        <Route path={pathNames.GateEntry} element={<GateEntry />} />
        <Route
          path={pathNames.CreateOrEditGateEntry}
          element={<CreateOrEditGateEntry />}
        />
        <Route path={pathNames.Inward} element={<Inward />} />
        <Route
          path={pathNames.CreateOrEditInward}
          element={<CreateOrEditInward />}
        />
        <Route path={pathNames.CustomerPriceList} element={<CustomerPriceList />} />
        <Route
          path={pathNames.CreateOrEditCustomerPriceList}
          element={<CreateOrEditCustomerPriceList />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;

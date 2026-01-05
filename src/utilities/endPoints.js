const endPoints = Object.freeze({
  // ---------Auth Endpoint---------
  login: "LoginAuth/UserLogin",

  // ---------Global Endpoint---------
  generateEntryId: "GlobalFunction/GetDocumentId?tableName=Entry",

  // ---------User Master Endpoints---------
  createUser: "UserMaster/UserMasterAdd",
  updateUser: "UserMaster/UserMasterUpdate",
  deleteUser: (id) => `UserMaster/UserMasterDelete?UserId=${id}`,
  getUsers: "UserMaster/UserMasterView",
  getUserCbo: "UserMaster/UserMasterDropDownCbo",

  // ---------Company Master Endpoints---------
  getCompany: "Company/CompanyView",
  getCompanyCbo: "Company/CompanyDropDownCbo",

  // ---------FinYear Master Endpoints---------
  getFinYear: "FinYear/FinYearView",
  getFinYearCbo: "FinYear/FinYearDropDownCbo",

  // ---------UserType Master Endpoints---------
  getUserType: "UserType/UserTypeView",
  getUserTypeCbo: "UserType/UserTypeDropDownCbo",

  // ---------Division Master Endpoints---------
  createDivision: "Division/DivisionAdd",
  updateDivision: "Division/DivisionUpdate",
  deleteDivision: (id) => `Division/DivisionDelete?DivisionId=${id}`,
  getDivision: "Division/DivisionView",
  getDivisionCbo: "Division/DivisionDropDownCbo",

  // ---------State Master Endpoints---------
  createState: "StateMaster/StateMasterAdd",
  updateState: "StateMaster/StateMasterUpdate",
  deleteState: (id) => `StateMaster/StateMasterDelete?StateId=${id}`,
  getState: "StateMaster/StateMasterView",
  getStateCbo: "StateMaster/StateMasterDropDownCbo",
  getStateById: (id) => `StateMaster/ReadStateData?StateId=${id}`,

  // ---------Area Master Endpoints---------
  createArea: "Area/AreaAdd",
  updateArea: "Area/AreaUpdate",
  deleteArea: (id) => `Area/AreaDelete?AreaId=${id}`,
  getArea: "Area/AreaView",
  getAreaCbo: "Area/AreaDropDownCbo",
  getAreaById: (id) => `Area/ReadAreaData?AreaId=${id}`,

  // ---------UOM Master Endpoints---------
  createUOM: "Uom/UomAdd",
  updateUOM: "Uom/UomUpdate",
  deleteUOM: (id) => `Uom/UomDelete?UomId=${id}`,
  getUOM: "Uom/UomView",
  getUOMCbo: "Uom/UomDropDownCbo",
  getUOMById: (id) => `Uom/ReadUomData?UomId=${id}`,

  // ---------Location Master Endpoints---------
  createLocation: "Location/LocationAdd",
  updateLocation: "Location/LocationUpdate",
  deleteLocation: (id) => `Location/LocationDelete?locationId=${id}`,
  getLocation: "Location/LocationView",
  getLocationCbo: "Location/LocationDropDownCbo",
  getLocationById: (id) => `Location/ReadLocationData?locationId=${id}`,

  // ---------Store Master Endpoints---------
  createStore: "Store/StoreAdd",
  updateStore: "Store/StoreUpdate",
  deleteStore: (id) => `Store/StoreDelete?storeId=${id}`,
  getStore: "Store/StoreView",
  getStoreCbo: "Store/StoreDropDownCbo",
  getStoreById: (id) => `Store/ReadStoreData?storeId=${id}`,

  // ---------Color Master Endpoints---------
  createColor: "Colour/ColourAdd",
  updateColor: "Colour/ColourUpdate",
  deleteColor: (id) => `Colour/ColourDelete?colourId=${id}`,
  getColor: "Colour/ColourView",
  getColorCbo: "Colour/ColourDropDownCbo",
  getColorById: (id) => `Colour/ReadColourData?colourId=${id}`,

  // ---------Size Master Endpoints---------
  createSize: "Sizes/SizeAdd",
  updateSize: "Sizes/SizeUpdate",
  deleteSize: (id) => `Sizes/SizeDelete?sizeId=${id}`,
  getSize: "Sizes/SizeView",
  getSizeCbo: "Sizes/SizeDropDownCbo",
  getSizeById: (id) => `Sizes/ReadSizeData?sizeId=${id}`,

  // ---------Dutydrawback Master Endpoints---------
  createDDB: "Dutydrawback/DutydrawbackAdd",
  updateDDB: "Dutydrawback/DutydrawbackUpdate",
  deleteDDB: (id) => `Dutydrawback/DutydrawbackDelete?dutydrawbackId=${id}`,
  getDDB: "Dutydrawback/DutydrawbackView",
  getDDBCbo: "Dutydrawback/DutydrawbackDropDownCbo",
  getDDBById: (id) => `Dutydrawback/ReadDutydrawbackData?dutydrawbackId=${id}`,

  // ---------Component Group Master Endpoints---------
  createCmpGrp: "ComponentGroup/ComponentGroupAdd",
  updateCmpGrp: "ComponentGroup/ComponentGroupUpdate",
  deleteCmpGrp: (id) =>`ComponentGroup/ComponentGroupDelete?ComponentGroupId=${id}`,
  getCmpGrp: "ComponentGroup/ComponentGroupView",
  getCmpGrpCbo: "ComponentGroup/ComponentGroupDropDownCbo",
  getCmpGrpById: (id) =>`ComponentGroup/ReadComponentGroupData?ComponentGroupId=${id}`,

  // ---------Component Master Endpoints---------
  createComponent: "Component/ComponentAdd",
  updateComponent: "Component/ComponentUpdate",
  deleteComponent: (id) => `Component/ComponentDelete?ComponentId=${id}`,
  getComponent: "Component/ComponentView",
  getComponentCbo: "Component/ComponentDropDownCbo",
  getComponentById: (id) => `Component/ReadComponentData?ComponentId=${id}`,

  // ---------Product Group Master Endpoints---------
  createPrdGrp: "ProductGroup/ProductGroupAdd",
  updatePrdGrp: "ProductGroup/ProductGroupUpdate",
  deletePrdGrp: (id) => `ProductGroup/ProductGroupDelete?GroupId=${id}`,
  getPrdGrp: "ProductGroup/ProductGroupView",
  getPrdGrpCbo: "ProductGroup/ProductGroupDropDownCbo",
  getPrdGrpById: (id) => `ProductGroup/ReadProductGroupData?GroupId=${id}`,

  // ---------Gst Commodity Master Endpoints---------
  createGstCmdt: "GstCommodity/CommodityAdd",
  updateGstCmdt: "GstCommodity/CommodityUpdate",
  deleteGstCmdt: (id) => `GstCommodity/CommodityDelete?CommodityId=${id}`,
  getGstCmdt: "GstCommodity/CommodityView",
  getGstCmdtCbo: "GstCommodity/CommodityDropDownCbo",
  getGstCmdtById: (id) => `GstCommodity/ReadCommodityData?CommodityId=${id}`,

  // ---------Product Master Endpoints---------
  createProduct: "Product/ProductAdd",
  updateProduct: "Product/ProductUpdate",
  deleteProduct: (id,finYear) => `Product/ProductDelete?ProductId=${id}&FinYearId=${finYear}`,
  getProduct: "Product/ProductView",
  getProductCbo: "Product/ProductDropDownCbo",
  getProductById: (id) => `Product/ReadProductData?ProductId=${id}`,
  getCmpByPrdId: (id) => `Product/ReadProductComponentData?ProductId=${id}`,
  getPrdBalByPrdId: (id,finYear) => `Product/ReadProductBalanceData?ProductId=${id}&FinYearId=${finYear}`,
  getLineItemsByPrdId: (id) => `Product/ReadItemMasterData?ProductId=${id}`,
  getLineItemsCbo: "Product/ProductItemDropDownCbo",
  getProductMasterDivById: (id) => `Product/ReadProductMasterDivisionData?ProductId=${id}`,
  getPrdOpByItemId: (id,finYear) => `Product/ReadProductOpeningData?ItemId=${id}&FinYearId=${finYear}`,
  updateProductOpening: "Product/ProductOpeningUpdateData",

  // ---------Account Group Master Endpoints---------
  createAccGrp: "AccountGroup/AccountGroupAdd",
  updateAccGrp: "AccountGroup/AccountGroupUpdate",
  deleteAccGrp: (id) => `AccountGroup/AccountGroupDelete?GroupId=${id}`,
  getAccGrp: "AccountGroup/AccountGroupView",
  getAccGrpCbo: "AccountGroup/AccountGroupDropDownCbo",
  getAccGrpById: (id) => `AccountGroup/ReadAccountGroupData?GroupId=${id}`,

  // ---------Account Head Master Endpoints---------
  createAccHead: "Achead/AcheadAdd",
  updateAccHead: "Achead/AcheadUpdate",
  deleteAccHead: (id,finYear) => `Achead/AcheadDelete?AccountId=${id}&FinYearId=${finYear}`,
  getAccHead: "Achead/AcheadView",
  getAccHeadCbo: "Achead/AcheadDropDownCbo",
  getAccHeadMsmeCbo: "Achead/AcheadMsmeDropDownCbo",
  getAccHeadById: (id) => `Achead/ReadAcheadData?AccountId=${id}`,
  getAccHeadBalById: (id,finYear) => `Achead/ReadAcheadBalanceData?AccountId=${id}&FinYearId=${finYear}`,
  getAccHeadMasterDivById: (id) => `Achead/ReadAcheadMasterDivisionData?AccountId=${id}`,
  
  // ---------Currency Master Endpoints---------
  createCurrency: "Currency/CurrencyAdd",
  updateCurrency: "Currency/CurrencyUpdate",
  deleteCurrency: (id) => `Currency/CurrencyDelete?CurrencyId=${id}`,
  getCurrency: "Currency/CurrencyView",
  getCurrencyCbo: "Currency/CurrencyDropDownCbo",

  // ---------Supplier Price List Endpoints---------
  createSupPriceList: "SupplierPriceList/PriceListAdd",
  updateSupPriceList: "SupplierPriceList/PriceListUpdate",
  deleteSupPriceList: (id) => `SupplierPriceList/PriceListDelete?MdocNo=${id}`,
  getSupPriceList: "SupplierPriceList/PriceListView",
  getSupPriceListById:(id)=> `SupplierPriceList/PriceListReadData?MdocNo=${id}`,

  // ---------Customer Price List Endpoints---------
  createCustomerPriceList: "CustomerPriceList/PriceListAdd",
  updateCustomerPriceList: "CustomerPriceList/PriceListUpdate",
  deleteCustomerPriceList: (id) => `CustomerPriceList/PriceListDelete?MdocNo=${id}`,
  getCustomerPriceList: "CustomerPriceList/PriceListView",
  getCustomerPriceListById:(id)=> `CustomerPriceList/PriceListReadData?MdocNo=${id}`,

  // ---------Purchase Order Endpoints---------
  createPurchaseOrder:"PurchaseOrder/PurchaseOrderAdd",
  updatePurchaseOrder:"PurchaseOrder/PurchaseOrderUpdate",
  getPurchaseOrder:"PurchaseOrder/PurchaseOrderView",
  deletePurchaseOrder:(id)=>`PurchaseOrder/PurchaseOrderDelete?MdocNo=${id}`,
  getPurchaseOrderById:(id)=>`PurchaseOrder/PurchaseOrderReadData?MdocNo=${id}`,
  getLastPurchaseOrder:(ot,dt)=>`PurchaseOrder/PurchaseOrderLastDetail?orderType=${ot}&documentDate=${dt}`,
  getProductsForPOByAccId:(id)=>`PurchaseOrder/PurchaseOrderProduct?accountId=${id}`,
  getPOPrdItemsByPrdId:(accId,prdId)=>`PurchaseOrder/PurchaseOrderProductItems?accountId=${accId}&productId=${prdId}`,

  // ---------Gate Entry Endpoints---------
  createGateEntry : "GateEntry/GateEntryAdd",
  updateGateEntry : "GateEntry/GateEntryUpdate",
  getGateEntry : "GateEntry/GateEntryView",
  deleteGateEntry :(id)=> `GateEntry/GateEntryDelete?mdocNo=${id}`,
  getLastEntryByDocDateNStore :(dt,store)=> `GateEntry/GateEntryLastDetail?documentDate=${dt}&StoreId=${store}`,
  getGateEntryCbo : "GateEntry/GateEntryDropDownCbo",

  // ---------Inward Endpoints---------
  createInward : "Inward/InwardAdd",
  updateInward : "Inward/InwardUpdate",
  getInward : "Inward/InwardView",
  getInwardById:(id)=>`Inward/InwardReadData?MdocNo=${id}`,
  deleteInward :(id)=> `Inward/InwardDelete?mdocNo=${id}`,
  getLastInwardByDocDateNStore :(dt,store)=> `Inward/InwardLastDocDetail?documentDate=${dt}&StoreId=${store}`,
  getInwardPOByAccId :(id,dt)=> `Inward/InwardPurchaseOrderDropdown?accountId=${id}&documentDate=${dt}`,
  getInwardPOProdByStoreNPoId :(store,po)=> `Inward/InwardPurchaseOrderProductDropdown?storeId=${store}&orderMdocNo=${po}`,
  getInwardPOProdItemsByPoNProdId :(po,prod)=> `Inward/InwardPurchaseOrderProductDropdown?orderMdocNo=${po}&productId=${prod}`,

});

export default endPoints;

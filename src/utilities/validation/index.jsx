import * as yup from "yup";
import { errorMessages } from "./errorMessages";

const {
  username_required = "",
  name_required = "",
  print_name_required = "",
  display_name_required = "",
  password_required = "",
  company_required = "",
  user_type_required = "",
  account_type_required = "",
  account_nature_required = "",
  fin_year_required = "",
  division_name_required = "",
  division_code_required = "",
  address_required = "",
  email_required = "",
  phone_required = "",
  phone_validation = "",
  pan_no_required = "",
  pan_no_format = "",
  gstin_required = "",
  gstin_validation = "",
  state_required = "",
  state_code = "",
  email_format = "",
  ssl_required = "",
  tls_required = "",
  area_required = "",
  uom_name_required = "",
  uom_symbol_required = "",
  uom_symbolGST_required = "",
  symbol_required = "",
  cost_rate_required = "",
  run_rate_required = "",
  color_required = "",
  size_required = "",
  print_ord_required = "",
  print_ord_valid = "",
  store_required = "",
  location_required = "",
  pin_code_required = "",
  pin_code_validation = "",
  ddb_required = "",
  cmdt_required = "",
  cmdt_type = "",
  hsn_required = "",
  group_required = "",
  uom_primary = "",
  uom_sec = "",
  prd_code = "",
  prd_name = "",
  prd_alias = "",
  alias_required = "",
  subname_required = "",
  prefix_required = "",
  parent_required = "",
  gstr_upload_type = "",
  reconcile_required = "",
  supplier_required = "",
  cur_required = "",
  account_name_required = "",
  po_number_required = "",
  po_date_required = "",
  party_required = "",
  delivery_date_required = "",
  delivery_store_required = "",
  order_by_required = "",
  status_required = "",
  status_date_required = "",
  order_type_required = "",
  doc_type_required = "",
  challan_required = "",
  challan_date_required = "",
  unit_required = "",
  fUnit_required = "",
} = errorMessages || {};

const regEx = {
  phoneNO: /^\d{10}$/,
  gstin: /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}\d[Z]{1}[A-Z\d]{1}$/,
  panNo: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
  pinCode: /^\d{6}$/,
};

export const loginValidationSchema = yup.object().shape({
  username: yup.string().required(username_required),
  password: yup.string().required(password_required),
});

export const loginFinalActionValidationSchema = yup.object().shape({
  finYear: yup.string().required(fin_year_required),
  division: yup.string().required(division_name_required),
});

export const createUserValidationSchema = yup.object().shape({
  companyId: yup.string().required(company_required),
  typeId: yup.string().required(user_type_required),
  userdisplayname: yup.string().required(display_name_required),
  userName: yup.string().required(username_required),
  userPassword: yup.string().when("$mode", {
    is: "create",
    then: () => yup.string().required(password_required),
    otherwise: () => yup.string().notRequired(),
  }),
  userEmailId: yup.string().email(email_format),
  securitySSL: yup.string().required(ssl_required),
  securityTLS: yup.string().required(tls_required),
});

export const createStateValidationSchema = yup.object().shape({
  stateName: yup.string().required(state_required),
  stateAlia: yup.string().required(state_code),
});

export const createAreaValidationSchema = yup.object().shape({
  areaName: yup.string().required(area_required),
  stateId: yup.string().required(state_required),
});

export const createUOMValidationSchema = yup.object().shape({
  uomName: yup.string().required(uom_name_required),
  uomSymbol: yup.string().required(uom_symbol_required),
  gstUomSymbol: yup.string().required(uom_symbolGST_required),
});
export const createColorValidationSchema = yup.object().shape({
  colourName: yup.string().required(color_required),
  colourAlia: yup.string().required(alias_required),
});

export const createSizeValidationSchema = yup.object().shape({
  sizeName: yup.string().required(size_required),
  sizeAlia: yup.string().required(alias_required),
  // printOrder: yup
  //   .number()
  //   .typeError(print_ord_valid)
  //   .required(print_ord_required),
});

export const createDDBValidationSchema = yup.object().shape({
  ddbName: yup.string().required(ddb_required),
});

export const createLocationValidationSchema = yup.object().shape({
  locationName: yup.string().required(location_required),
  storeId: yup.string().required(store_required),
});

export const createStoreValidationSchema = yup.object().shape({
  storeName: yup.string().required(store_required),
  storeAlia: yup.string().required(alias_required),
  storeAddress: yup.string().required(address_required),
  storeType: yup.string().required(address_required),
  pinCode: yup
    .string()
    .matches(regEx.pinCode, pin_code_validation)
    .required(pin_code_required),
  stateId: yup.string().required(state_required),
});

export const createDivisionValidationSchema = yup.object().shape({
  companyId: yup.string().required(state_required),
  divisionName: yup.string().required(division_name_required),
  divisionCode: yup
    .string()
    .length(3, "Division code must be exactly 3 characters long")
    .required(division_code_required),
  divisionAddress: yup.string().required(address_required),
  emailId: yup.string().email(email_format).required(email_required),
  phoneNo: yup.string().required(phone_required),
  gstinNo: yup
    .string()
    .matches(regEx.gstin, gstin_validation)
    .required(gstin_required),
});

export const createCmdtValidationSchema = yup.object().shape({
  commodityName: yup.string().required(cmdt_required),
  hsnCode: yup.string().required(hsn_required),
  commodityType: yup.string().required(cmdt_type),
});

export const prdGrpValidationSchema = yup.object().shape({
  groupName: yup.string().required(name_required),
  groupPrefix: yup.string().required(prefix_required),
});

export const createProductValidationSchema = yup.object().shape({
  productName: yup.string().required(prd_name),
  productGroupId: yup.string().required(group_required),
  uomIdMain: yup.string().required(uom_primary),
  uomIdSub: yup.string().required(uom_sec),
  commodityId: yup.string().required(cmdt_required),
  productAlia: yup.string().required(prd_alias),
});

export const accGrpValidationSchema = yup.object().shape({
  groupName: yup.string().required(name_required),
  // groupAlia: yup.string().required(alias_required),
  parentGroupId: yup.string().required(parent_required),
});

export const accHeadValidationSchema = yup.object().shape({
  accountName: yup.string().required(name_required),
  accountPrintName: yup.string().required(print_name_required),
  accountType: yup.string().required(account_type_required),
  accountNature: yup.string().required(account_nature_required),
  accountGroupId: yup.string().required(group_required),
  // areaId: yup.string().required(area_required),
  phoneNo: yup
    .string()
    // .required(phone_required)
    .test("is-valid-contact", phone_validation, function (value) {
      if (!value) return true; // Empty is allowed
      return regEx.phoneNO.test(value); // Validate if entered
    }),
  emailId: yup.string().nullable().email(email_format),
  gstin: yup
    .string()
    .nullable()
    .when("$gstReq", {
      is: (val) => val === true || val === "true",
      then: (schema) =>
        schema
          .required(gstin_required)
          .test("is-valid-gstin", gstin_validation, function (value) {
            if (!value) return false; // If required, value must be valid and present
            return regEx.gstin.test(value);
          }),
      otherwise: (schema) =>
        schema
          .notRequired()
          .test("is-valid-gstin", gstin_validation, function (value) {
            if (!value) {
              return true;
            }
            return regEx.gstin.test(value);
          }),
    }),
  panNo: yup
    .string()
    .nullable()
    .when("$panReq", {
      is: (val) => val === true || val === "true",
      then: (schema) =>
        schema.required(pan_no_required).matches(regEx.panNo, pan_no_format),
      otherwise: (schema) =>
        schema
          .notRequired()
          .test("is-valid-optional-pan", pan_no_format, function (value) {
            if (!value) return true;
            return regEx.panNo.test(value.toUpperCase().trim());
          }),
    }),
  // pinCode: yup.string().required(pin_code_required),
  accountReconcileType: yup.string().required(reconcile_required),
  gstrUploadType: yup.string().required(gstr_upload_type),
});

export const currencyValidationSchema = yup.object().shape({
  currencyName: yup.string().required(name_required),
  currencySubName: yup.string().required(subname_required),
  currencySymbol: yup.string().required(symbol_required),
  runningRate: yup.string().required(run_rate_required),
  costingRate: yup.string().required(cost_rate_required),
});

export const itemSchema = yup.object().shape({
  itemId: yup.string().required("Item is required"),
  productRate: yup
    .number()
    .typeError("Rate must be a number")
    .positive("Rate must be greater than 0")
    .required("Rate is required"),
  ratePerUom: yup.string().required("UOM is required"),
  rateStatus: yup.string().required("Rate Status is required"),
  productStatus: yup.string().required("Product Status is required"),
});

export const SupPriceListCreateSchema = yup.object().shape({
  accountId: yup.string().required(supplier_required),
  currencyId: yup.string().required(cur_required),
  prods: yup
    .array()
    .min(1, "At least one product is required")
    .of(
      yup.object().shape({
        items: yup.array().min(1, "Each product must have at least one item"),
      })
    ),
});

export const CustomerPriceListCreateSchema = yup.object().shape({
  accountId: yup.string().required("Customer is required"),
  currencyId: yup.string().required(cur_required || "Currency is required"),
  prods: yup
    .array()
    .min(1, "At least one product is required")
    .of(
      yup.object().shape({
        items: yup.array().min(1, "Each product must have at least one item"),
      })
    ),
});

export const poValidationSchema = yup.object().shape({
  orderType: yup.string().required(order_type_required),
  documentNo: yup.number().required(po_number_required),
  documentDate: yup.date().required(po_date_required),
  accountId: yup.string().required(party_required),
  deliveryDate: yup.string().required(delivery_date_required),
  deliveryStoreId: yup.string().required(delivery_store_required),
  orderBy: yup.string().required(order_by_required),
  orderStatus: yup.string().required(status_required),
  orderStatusDate: yup.string().required(status_date_required),
});

export const enValidationSchema = yup.object().shape({
  documentNo: yup.number().required(po_number_required),
  documentDate: yup.date().required(po_date_required),
  documentType: yup.string().required(doc_type_required),
  accountId: yup
    .string()
    .when("$accReq", {
      is: (val) => val === true || val === "true",
      then: (schema) => schema.required(party_required),
      otherwise: (schema) => schema.notRequired(),
    }),
  storeId: yup.string().required(unit_required),
  fromStoreId:  yup
    .string()
    .when("$fStoreReq", {
      is: (val) => val === true || val === "true",
      then: (schema) => schema.required(fUnit_required),
      otherwise: (schema) => schema.notRequired(),
    }),
  challanNo: yup.string().required(challan_required),
  challanDate: yup.date().required(challan_date_required),
});

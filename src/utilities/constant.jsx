export const APP_DEFAULT_PATH = "/";
export const HORIZONTAL_MAX_ITEM = 7;
export const DRAWER_WIDTH = 260;
export const MINI_DRAWER_WIDTH = 60;
export const MENU_ORIENTATION = {
  HORIZONTAL: "horizontal",
  VERTICAL: "vertical",
};
export const THEME_MODE = {
  DARK: "dark",
  LIGHT: "light",
};
export const THEME_DIRECTION = {
  LTR: "ltr",
  RTL: "rtl",
};
export const NAV_ACTION_TYPE = {
  FUNCTION: "function",
  LINK: "link",
};
export const GENDER = {
  MALE: "Male",
  FEMALE: "Female",
};

export const eventListnerKeys = Object.freeze({
  STORAGE_LISTNER: "GET_ITEM",
  TOKE_EXPIRED: "TOKEN_EXPIRED",
});

export const ynMap = { Y: "Yes", N: "No" };

export const masterKeys = Object.freeze({
  USER: "user",
  DIVISION: "div",
  AREA: "area",
  STATE: "state",
  LOCATION: "location",
  STORE: "store",
  UOM: "uom",
  COLOR: "color",
  SIZE: "size",
  DDB: "ddb",
  CMP_GRP: "cmp_grp",
  CMP: "cmp",
  PRD_GRP: "prd_grp",
  PRD: "prd",
  GST_CMDT: "gst_cmdt",
  ACC_GRP:"acc_grp",
  ACC_HEAD:"acc_head",
  CUR:"cur"
});

export const localStorageKeys = Object.freeze({
  access_token: "access_token",
  last_visited_path: "last_visited_path",
  user_details: "user_details",
  user_type: "user_type",
  edit_mode: "edit_mode",
  div:"div",
  fin:"fin"
});

export const ToastAnimationKeys = {
  SlideLeft: "SlideLeft",
  SlideUp: "SlideUp",
  SlideRight: "SlideRight",
  SlideDown: "SlideDown",
  Grow: "Grow:",
  Fade: "Fade",
};

export const GlobalStyles = {
  grid: {
    minHeight: {
      xs: "calc(100vh - 250px)",
      sm: "calc(100vh - 220px)",
      md: "calc(100vh - 200px)",
    },
  },
  gridItem: {
    responsive: {
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      gap: 1,
    },
    non_responsive: { display: "flex", flexDirection: "row", gap: 1 },
  },
  card: {
    maxWidth: { xs: 720, md: 522 },
    "& > *": { flexGrow: 1, flexBasis: "50%" },
  },
};

export const productClasses = [
  { id: "ST", name: "Stockable" },
  { id: "NS", name: "Non-stockable" },
]

export const accNature = [
  { id: "NR", name: "Normal" },
  { id: "BL", name: "Black List" },
]

export const gstrUploadType = [
  { id: "MT", name: "Monthly" },
  { id: "QR", name: "Quarterly" },
]

export const billType = [
  { id: "OA", name: "Quarterly" },
  { id: "NR", name: "New Bill" },
  { id: "AG", name: "Against Bill" },
  { id: "AV", name: "Advance" },
]

export const accType = [
  { id: "CM", name: "Composition" },
  { id: "RG", name: "Regular" },
  { id: "UR", name: "Unregister" },
  { id: "NA", name: "Not Applicable" },
]

export const reconcileType = [
  { id: "DL", name: "Daily" },
  { id: "WK", name: "Weekly" },
  { id: "MT", name: "Monthly" },
  { id: "QR", name: "Quarterly" },
  { id: "YR", name: "Yearly" },
  { id: "NA", name: "Never" },
]

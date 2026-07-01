import AsyncStorage from "@react-native-async-storage/async-storage";
import { isIOS } from "../helpers/constant";
import { Alert, ToastAndroid } from "react-native";
import { primarycolor, secondarycolor } from "./constant";

export const generateURL = (obj) => {
  // Initialize an array to hold key-value pairs
  const keyValuePairs = [];

  // Loop through the object's properties
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      // Encode the key and value and add them to the array
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(obj[key]);
      keyValuePairs.push(`${encodedKey}=${encodedValue}`);
    }
  }

  // Join the key-value pairs with "&" and add them to the base URL
  const queryString = keyValuePairs.join('&');
  const url = `?${queryString}`;

  return url;
}


export const clearStorage = async () => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    alert('Unable to clear storage')
    console.error('Error clearing AsyncStorage:', error);
  }
};


export const formattedDate = (date) => {
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  let form_date = date.toLocaleDateString('en-US', options);
  return form_date

}
export const formattedTime = (date) => {
  const hours = String(date.getHours()).padStart(2, '0'); // Ensure two digits for hours
  const minutes = String(date.getMinutes()).padStart(2, '0'); // Ensure two digits for minutes
  return `${hours}:${minutes}`; // Format as HH:MM
};


export const formatDateTime = (isoString) => {
  const date = new Date(isoString);

  // Format date as DD/MM/YYYY
  const formattedDate = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;

  return formattedDate;
};

export const formatTime = (isoString) => {
  const date = new Date(isoString);

  // Convert to IST (UTC +5:30)
  const istOffset = 5 * 60 + 30; // IST offset in minutes
  const utcOffset = date.getTimezoneOffset(); // UTC offset in minutes
  const istDate = new Date(date.getTime() + (istOffset + utcOffset) * 60000); // Adjust for IST

  // Format time as HH:MM
  const hours = String(istDate.getHours()).padStart(2, '0');
  const minutes = String(istDate.getMinutes()).padStart(2, '0');
  const formattedTime = `${hours}:${minutes}`;

  return formattedTime;
};

export const popUpp = (message) => {
  if (isIOS) {
    Alert.alert('', message);
  }
  else {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  }
}

export function formatDateTimeChat(isoString) {
  const inputDate = new Date(isoString);
  const now = new Date();

  const isToday = inputDate.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = inputDate.toDateString() === yesterday.toDateString();

  if (isToday) {
    // Show time only, like "08:26 AM"
    return inputDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (isYesterday) {
    return "Yesterday";
  } else {
    // Show formatted date like "Apr 9, 2025"
    return inputDate.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

export const parseEstDate = (s) => {
  if (!s) return null;
  // keep only date part
  const [datePart] = String(s).split(' ');
  const [y, m, d] = datePart.split('-').map(n => parseInt(n, 10));
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d); // local date
};

// pretty print as DD/MM/YYYY
export const formatDDMMYYYY = (date) => {
  if (!(date instanceof Date) || isNaN(date)) return '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = date.getFullYear();
  return `${dd}/${mm}/${yy}`;
};


export const formatHHMM = (date) => {
  if (!date) return '';
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}


export const getCurrentDate = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const formatTimeAMPM = (date) => {
  if (!date) return '';

  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  // Convert to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'

  // Add leading zeros to minutes
  minutes = String(minutes).padStart(2, '0');

  return `${hours}:${minutes} ${ampm}`;
};

export const formatReadableDate = (dateStr) => {
  if (!dateStr) return '-';

  // Replace space with 'T' for Android compatibility
  const safeDate = new Date(dateStr.replace(' ', 'T'));

  if (isNaN(safeDate)) return dateStr; // fallback if invalid

  return safeDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};


export const INDIAN_STATES = [
  { label: "Andhra Pradesh", value: "Andhra Pradesh" },
  { label: "Arunachal Pradesh", value: "Arunachal Pradesh" },
  { label: "Assam", value: "Assam" },
  { label: "Bihar", value: "Bihar" },
  { label: "Chhattisgarh", value: "Chhattisgarh" },
  { label: "Goa", value: "Goa" },
  { label: "Gujarat", value: "Gujarat" },
  { label: "Haryana", value: "Haryana" },
  { label: "Himachal Pradesh", value: "Himachal Pradesh" },
  { label: "Jharkhand", value: "Jharkhand" },
  { label: "Karnataka", value: "Karnataka" },
  { label: "Kerala", value: "Kerala" },
  { label: "Madhya Pradesh", value: "Madhya Pradesh" },
  { label: "Maharashtra", value: "Maharashtra" },
  { label: "Manipur", value: "Manipur" },
  { label: "Meghalaya", value: "Meghalaya" },
  { label: "Mizoram", value: "Mizoram" },
  { label: "Nagaland", value: "Nagaland" },
  { label: "Odisha", value: "Odisha" },
  { label: "Punjab", value: "Punjab" },
  { label: "Rajasthan", value: "Rajasthan" },
  { label: "Sikkim", value: "Sikkim" },
  { label: "Tamil Nadu", value: "Tamil Nadu" },
  { label: "Telangana", value: "Telangana" },
  { label: "Tripura", value: "Tripura" },
  { label: "Uttar Pradesh", value: "Uttar Pradesh" },
  { label: "Uttarakhand", value: "Uttarakhand" },
  { label: "West Bengal", value: "West Bengal" },
  { label: "Andaman and Nicobar Islands", value: "Andaman and Nicobar Islands" },
  { label: "Chandigarh", value: "Chandigarh" },
  { label: "Dadra and Nagar Haveli and Daman and Diu", value: "Dadra and Nagar Haveli and Daman and Diu" },
  { label: "Delhi", value: "Delhi" },
  { label: "Jammu and Kashmir", value: "Jammu and Kashmir" },
  { label: "Ladakh", value: "Ladakh" },
  { label: "Lakshadweep", value: "Lakshadweep" },
  { label: "Puducherry", value: "Puducherry" }
];


export const AMC_STATUS = [
  { label: "To Be Started", value: "TO_BE_STARTED" },
  { label: "Ongoing", value: "ON_GOING" },
  { label: "About To Expire", value: "ABOUT_TO_EXPIRE" },
  { label: "Expired", value: "EXPIRED" },
];

export const STATUS_STYLES = {
  TO_BE_STARTED: { bg: "#E3F2FD", color: "#1976D2" },
  ON_GOING: { bg: "#DAF8E6", color: "#294736" },
  ABOUT_TO_EXPIRE: { bg: "#FFF3E0", color: "#F57C00" },
  EXPIRED: { bg: "#F4D7D6", color: "#C83532" },
};

export const STATUS_LABELS = {
  TO_BE_STARTED: "To Be Started",
  ON_GOING: "On Going",
  ABOUT_TO_EXPIRE: "About to Expire",
  EXPIRED: "Expired"
};

export const CUSTOMER_STATUS = [
  { label: "Active", value: "ACTIVE" },
  { label: "InActive", value: "INACTIVE" },

];

export const toColor = (c, fallback) => {
  if (typeof c !== "string") return fallback;
  const s = c.trim();
  const hex = s.startsWith("#") ? s : `#${s}`;
  // accept #RGB, #RRGGBB, or #AARRGGBB
  return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex) ? hex : fallback;
};



export const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

export const formatAlerDateTime = (str) => {
  if (!str) return "---";
  try {
    // Handle "YYYY-MM-DD HH:mm:ss" reliably on iOS by inserting "T"
    const safe = String(str).includes("T") ? String(str) : String(str).replace(" ", "T");
    const d = new Date(safe);
    if (Number.isNaN(d.getTime())) return String(str);
    const dd = pad(d.getDate());
    const mm = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    let hrs = d.getHours();
    const mins = pad(d.getMinutes());
    const ampm = hrs >= 12 ? "PM" : "AM";
    hrs = hrs % 12 || 12;
    return `${dd}/${mm}/${yyyy}, ${hrs}:${mins} ${ampm}`;
  } catch {
    return String(str);
  }
};


export const getDayCount = (from, to) => {
  try {
    const fromDate = new Date(from)
    const toDate = new Date(to)
    // +1 to include both start and end date
    return Math.abs(Math.round((toDate - fromDate) / (1000 * 60 * 60 * 24))) + 1
  } catch {
    return 1
  }
}

export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\b\w/g, char => char.toUpperCase());
};

export const formatTimestamp = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatMonthstamp = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    month: "short",

  });
};

export const formatDateDDMMYYYY = (date) => {
  if (!date) return 'Select Date'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

// Helper function to format date as YYYY-MM-DD
export const formatDateYYYYMMDD = (date) => {
  if (!date) return ''
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${year}-${month}-${day}`
}

// Helper function to format time (HH:MM to HH:MM AM/PM)
export const formatTimeShift = (timeString) => {
  if (!timeString) return '----'
  try {
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  } catch (error) {
    return timeString
  }
}




export const formatDateNews = (val) => {
  if (!val) return "---";

  // Build a Date object from seconds (numeric) or from the string
  let dateObj;
  const isNumeric = typeof val === "number" || (/^\d+$/.test(String(val)));
  if (isNumeric) {
    // treat as epoch seconds
    const secs = Number(val);
    dateObj = new Date(secs * 1000);
  } else {
    dateObj = new Date(val);
  }

  if (isNaN(dateObj.getTime())) return "---";

  const dd = String(dateObj.getDate()).padStart(2, "0");
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const yyyy = String(dateObj.getFullYear());

  return `${dd}/${mm}/${yyyy}`;
};

export const formatAlertDateTime = (dateString) => {
  if (!dateString) return "";

  // Convert "2025-08-20 17:20:36" → "2025-08-20T17:20:36"
  const dateObj = new Date(dateString.replace(" ", "T"));

  if (isNaN(dateObj.getTime())) return "";

  const day = String(dateObj.getDate()).padStart(2, "0");
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const year = dateObj.getFullYear();

  // Time → HH:MM AM/PM
  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12; // 0 → 12

  return `${day}/${month}/${year}, ${hours}:${minutes} ${ampm}`;
};


export const UNIXformatDate = (timestamp) => {
    if (!timestamp) return "--"
    const ms = parseInt(timestamp, 10)
    if (isNaN(ms)) return "--"
    const date = new Date(ms * 1000)
    return date.toLocaleDateString()
}

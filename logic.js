(function (global) {
  const SURNAMES = [
    "Nguyễn", "Trần", "Phạm", "Hoàng", "Huỳnh", "Đặng", "Dương", "Trương",
    "Đinh", "Phan", "Đoàn", "Trịnh", "Lương", "Phùng", "Vương", "Triệu",
    "Quách", "Thạch", "Nghiêm", "Khương", "Châu", "Tống", "Thái", "Kiều",
    "Bạch", "Doãn", "Nông", "Đồng", "Khổng", "Khuất", "Khúc", "Quản",
    "Uông", "Tăng", "Tiêu", "Diệp", "Giáp", "Thẩm", "Đường", "Thiệu",
    "Ninh", "Đổng", "Điền", "Trình"
  ];

  const MIDDLES = [
    "Thị", "Kim", "Ngọc", "Minh", "Thanh", "Thảo", "Thu", "Hà", "Linh", "Mai",
    "Lan", "Anh", "Hoa", "Hồng", "Như", "Quỳnh", "Xuân", "Phương", "Trúc", "Diệu",
    "Bích", "Yến", "Loan", "Hạnh", "Dung", "Tâm", "Vân", "Khánh", "Giang", "Tuyết",
    "Băng", "Châu", "Diễm", "Huyền", "Nghi", "Oanh", "Tú", "Trang", "Thúy", "Kiều",
    "Sen", "Nữ", "Ý", "Nhàn", "Thắm", "Huệ", "Lệ", "Gấm", "Mến", "Quê",
    "Liên", "Hằng", "Di", "Phấn", "Sương", "Thơm", "Uyên", "Vy", "Xuyến", "Nguyệt",
    "Ánh", "Nhã", "Nụ", "Dâu", "Trâm", "Tiểu", "Uyển", "Nhụ", "Diệp"
  ];

  const GIVENS = [
    "Mai", "Lan", "Anh", "Hoa", "Hương", "Thảo", "Quyên", "Linh", "Ngọc", "Hà",
    "Hạnh", "Dung", "Thủy", "Vân", "Yến", "Trang", "Phương", "Quỳnh", "Nhung", "Diễm",
    "Chi", "Thúy", "Kiều", "Xuân", "Hòa", "Bích", "Tuyết", "Trúc", "Sen", "Nghi",
    "Oanh", "Tú", "Khánh", "Giang", "Châu", "Băng", "Nguyệt", "Ánh", "Hồng", "Loan",
    "Nương", "Phi", "Diệu", "Huệ", "Lệ", "Như", "Vy", "Uyên", "Thắm", "Nhàn",
    "Tâm", "Liên", "Mơ", "Sương", "Thơm", "Xuyến", "Nhi", "Ngân", "Gấm", "Hằng",
    "Trâm", "Nhã", "Nụ", "Dâu", "Uyển", "Nhụ", "Diệp", "Liễu", "Mộng", "Nga",
    "Tím", "Trinh", "Châm", "Giao", "Hiền", "Đào", "Cúc", "Phượng", "Hướng", "Hạ",
    "Thu", "Ý", "Nữ", "Thục", "Phấn", "Quê"
  ];

  const LOW = "abcdefghijklmnpqrstuvwxyz";
  const UPP = "ABCDEFGHIJKLMNPQRSTUVWXYZ";
  const DIG = "123456789";

  function randInt(n) {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function pick(arr) {
    return arr[randInt(arr.length)];
  }

  function titleCase(s) {
    return s.toLowerCase()
      .replace(/(^|\s)đ/g, "$1Đ")
      .replace(/(^|\s)([a-zà-ỹ])/g, function (_m, p1, c) {
        return p1 + c.toUpperCase();
      });
  }

  function noDiac(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase();
  }

  function genSurname() {
    return pick(SURNAMES);
  }

  function genName(excludeWord) {
    let mid = pick(MIDDLES);
    let giv = pick(GIVENS);
    let tries = 0;
    while ((mid === giv || (excludeWord && (mid === excludeWord || giv === excludeWord))) && tries < 20) {
      mid = pick(MIDDLES);
      giv = pick(GIVENS);
      tries++;
    }
    return titleCase(mid + " " + giv);
  }

  function genPassword() {
    const chars = [pick(LOW), pick(UPP), pick(DIG)];
    const all = LOW + UPP + DIG;
    while (chars.length < 16) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      const t = chars[i];
      chars[i] = chars[j];
      chars[j] = t;
    }
    return chars.join("");
  }

  const EMAIL_NAMES = Array.from(new Set(
    GIVENS.concat(["Huyền", "Minh", "Thanh", "Kim"])
      .map(noDiac)
      .filter(function (w) {
        return /^[a-z]+$/.test(w) && w.length >= 3 && w.length <= 6 && w.indexOf("o") < 0;
      })
  ));

  const SYLLABLES = EMAIL_NAMES.slice();

  function randFrom(charset, len) {
    let out = "";
    for (let i = 0; i < len; i++) out += pick(charset);
    return out;
  }

  function genEmailLocal() {
    const targetLen = 8 + randInt(7); 
    const minNameLen = Math.max(3, targetLen - 9);
    const maxNameLen = Math.min(6, targetLen - 4);
    const pool = EMAIL_NAMES.filter(function (w) {
      return w.length >= minNameLen && w.length <= maxNameLen;
    });
    const namePart = pick(pool.length ? pool : EMAIL_NAMES);
    const rem = targetLen - namePart.length; 

    const minNum = Math.max(2, rem - 4);
    const maxNum = Math.min(5, rem - 2);
    const numLen = minNum + randInt(maxNum - minNum + 1);
    const charLen = rem - numLen;

    const numPart = randFrom(DIG, numLen);
    const charPart = randFrom(LOW, charLen);
    return namePart + numPart + charPart;
  }

  function genEmail() {
    return genEmailLocal();
  }

  function emailFromName(ho, ten) {
    const parts = String(ten || "").trim().split(/\s+/);
    const rawGiven = parts.length ? parts[parts.length - 1] : String(ho || "");
    let namePart = noDiac(rawGiven).replace(/[^a-z]/g, "").replace(/o/g, "");
    if (namePart.length < 3 || namePart.length > 6) {
      return genEmailLocal();
    }
    const minTotal = Math.max(8, namePart.length + 4);
    const maxTotal = Math.min(14, namePart.length + 9);
    const targetLen = minTotal + randInt(maxTotal - minTotal + 1);
    const rem = targetLen - namePart.length;

    const minNum = Math.max(2, rem - 4);
    const maxNum = Math.min(5, rem - 2);
    const numLen = minNum + randInt(maxNum - minNum + 1);
    const charLen = rem - numLen;

    return namePart + randFrom(DIG, numLen) + randFrom(LOW, charLen);
  }

  function generateAll() {
    const ho = genSurname();
    const ten = genName(ho);
    return {
      ho: ho,
      ten: ten,
      full: (ho + " " + ten).trim(),
      password: genPassword(),
      email: genEmail()
    };
  }

  const api = {
    randInt: randInt,
    pick: pick,
    titleCase: titleCase,
    noDiac: noDiac,
    genSurname: genSurname,
    genName: genName,
    genPassword: genPassword,
    genEmailLocal: genEmailLocal,
    genEmail: genEmail,
    emailFromName: emailFromName,
    generateAll: generateAll,
    SURNAMES: SURNAMES,
    MIDDLES: MIDDLES,
    GIVENS: GIVENS,
    EMAIL_NAMES: EMAIL_NAMES,
    SYLLABLES: SYLLABLES
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.NameGen = api;
})(typeof window !== "undefined" ? window : globalThis);

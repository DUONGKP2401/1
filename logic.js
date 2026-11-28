(function (global) {
  const SURNAMES = ["Nguyễn","Trần","Lê","Phạm","Hoàng","Huỳnh","Vũ","Võ","Đặng","Bùi","Đỗ","Hồ","Ngô","Dương","Lý","Trương","Đinh","Mai","Tô","Thạch","Lâm","Phan","Quách","Trịnh","Sầm","Nghiêm","Mạnh","Hứa","Khương","Liễu","La","Lộc","Tăng","Tiêu","Diêm","Hà","Cao","Phó","Điền","Vi","Yên","Đàm","Kim","Thôi","Thiệu","Vĩnh","Lưu","Chu","Vạn","Doãn","Hàn","Khổng","Từ","Uông","Bạch","Bảo","Phùng","Nhậm","Thường","Ưng","Viên","Sử","Kỷ","Mẫn","Triệu","Tạ","Thái","Kiều","Ninh","Ôn","Phí","Phương","Quyền","Sái","Khuông","Lương","Thẩm","Thiện","Thục","Tiết","Trang","Trường","Tư","Vân","Vương","Xiểm","Gia","Cảnh","Diệp","Giáp","Nghiễm","Quảng","Sơn","Xích"];
  const MIDDLES = ["Thị","Kim","Ngọc","Minh","Thanh","Thảo","Thu","Hà","Linh","Mai","Lan","Anh","Hoa","Hồng","Như","Quỳnh","Xuân","Phương","Trúc","Diệu","Bích","Yến","Loan","Hạnh","Dung","Tâm","Vân","Khánh","Giang","Tuyết","Băng","Châu","Diễm","Huyền","Nghi","Oanh","Tú","Trang","Thúy","Kiều","Sen","Nữ","Ý","Nhàn","Thắm","Huệ","Lệ","Gấm","Mến","Quê","Liên","Hằng","Di","Phấn","Sương","Thơm","Uyên","Vy","Xuyến","Nguyệt","Ánh","Nhã","Nụ","Dâu","Trâm","Tiểu","Uyển","Nhụ","Diệp"];
  const GIVENS = ["Mai","Lan","Anh","Hoa","Hương","Thảo","Quyên","Linh","Ngọc","Hà","Hạnh","Dung","Thủy","Vân","Yến","Trang","Phương","Quỳnh","Nhung","Diễm","Chi","Thúy","Kiều","Xuân","Hòa","Bích","Tuyết","Trúc","Sen","Nghi","Oanh","Tú","Khánh","Giang","Châu","Băng","Nguyệt","Ánh","Hồng","Loan","Nương","Phi","Diệu","Huệ","Lệ","Như","Vy","Uyên","Thắm","Nhàn","Tâm","Liên","Mơ","Sương","Thơm","Xuyến","Nhi","Ngân","Gấm","Hằng","Trâm","Nhã","Nụ","Dâu","Uyển","Nhụ","Diệp","Liễu","Mộng","Nga","Tím","Trinh","Châm","Giao","Hiền","Đào","Cúc","Phượng","Hướng","Hạ","Thu","Ý","Nữ","Thục","Phấn","Quê"];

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
  function pick(arr) { return arr[randInt(arr.length)]; }

  function titleCase(s) {
    return s.toLowerCase()
      .replace(/(^|\s)đ/g, "$1Đ")
      .replace(/(^|\s)([a-zà-ỹ])/g, function (_m, p1, c) { return p1 + c.toUpperCase(); });
  }

  function noDiac(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
  }

  function genSurname() { return pick(SURNAMES); }
  function genName() { return titleCase(pick(MIDDLES) + " " + pick(GIVENS)); }

  function genPassword() {
    const chars = [pick(LOW), pick(UPP), pick(DIG)];
    const all = LOW + UPP + DIG;
    while (chars.length < 16) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      const t = chars[i]; chars[i] = chars[j]; chars[j] = t;
    }
    return chars.join("");
  }

  const SYLLABLES = Array.from(new Set(
    SURNAMES.concat(MIDDLES, GIVENS)
      .map(noDiac)
      .filter(function (w) { return /^[a-z]+$/.test(w) && w.length >= 2 && w.indexOf("o") < 0; })
  ));

  function genEmailLocal() {
    let letters = "";
    const parts = 1 + randInt(2);
    for (let i = 0; i < parts; i++) letters += pick(SYLLABLES);
    letters = letters.replace(/o/g, "").replace(/[^a-z]/g, "").slice(0, 6);
    while (letters.length < 4) letters += pick(LOW);
    let digits = "";
    for (let i = 0; i < 2; i++) digits += pick(DIG);
    let local = (letters + digits).slice(0, 8);
    if (!/^[a-z]/.test(local)) local = pick(LOW) + local.slice(1);
    return local;
  }

  function genEmail() { return genEmailLocal() + "@hotmail.com"; }

  function emailFromName(ho, ten) {
    let base = (noDiac(ho) + noDiac(ten)).replace(/[^a-z]/g, "").replace(/o/g, "").slice(0, 6);
    while (base.length < 3) base += pick(LOW);
    let digits = "";
    for (let i = 0; i < 2; i++) digits += pick(DIG);
    return (base + digits).slice(0, 8) + "@hotmail.com";
  }

  function generateAll() {
    const ho = genSurname();
    const ten = genName();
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
    SYLLABLES: SYLLABLES
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.NameGen = api;
})(typeof window !== "undefined" ? window : globalThis);

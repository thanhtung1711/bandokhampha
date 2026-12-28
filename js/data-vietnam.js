/*
 * CONTENT: Vietnam regions and provinces.
 *
 * Sources (checked 2026-12-23):
 * - Regions: Resolution 306/NQ-CP, 5 Oct 2025, page 7
 *   https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/10/306-cp.signed.pdf
 * - Province names: Resolution 202/2025/QH15
 *   https://baochinhphu.vn/nghi-quyet-cua-quoc-hoi-ve-sap-xep-don-vi-hanh-chinh-cap-tinh-102250612191145158.htm
 *
 * Array order = unlock order. Province "vn-XX" ids match assets/map-vietnam.svg.
 */
const VIETNAM_REGIONS = [
  {
    id: 'red-river-delta',
    name: 'Đồng bằng sông Hồng',
    color: '#ffd166',
    provinces: ['vn-01', 'vn-31', 'vn-22', 'vn-24', 'vn-33', 'vn-37'],
    // Hà Nội, Hải Phòng, Quảng Ninh, Bắc Ninh, Hưng Yên, Ninh Bình
  },
  {
    id: 'northern-mountains',
    name: 'Trung du và miền núi phía Bắc',
    color: '#95d5b2',
    provinces: ['vn-25', 'vn-19', 'vn-20', 'vn-04', 'vn-08', 'vn-15', 'vn-12', 'vn-11', 'vn-14'],
    // Phú Thọ, Thái Nguyên, Lạng Sơn, Cao Bằng, Tuyên Quang, Lào Cai, Lai Châu, Điện Biên, Sơn La
  },
  {
    id: 'north-central',
    name: 'Bắc Trung Bộ',
    color: '#ffb5a7',
    provinces: ['vn-38', 'vn-40', 'vn-42', 'vn-44', 'vn-46'],
    // Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Trị, Huế
  },
  {
    id: 'south-central-highlands',
    name: 'Duyên hải Nam Trung Bộ và Tây Nguyên',
    color: '#cdb4db',
    provinces: ['vn-48', 'vn-51', 'vn-52', 'vn-66', 'vn-56', 'vn-68'],
    // Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng
    // The archipelagos lie far out at sea: they get their own frames, so the provinces stay big enough to tap.
    // Boxes are [x, y, width, height] in map units: `from` = place on the map, `to` = frame in the zoomed view.
    view: [312, 438, 310, 380],
    insets: [
      { id: 'vn-48', name: 'Hoàng Sa', from: [546, 395, 110, 102], to: [470, 442, 146, 110] },
      { id: 'vn-56', name: 'Trường Sa', from: [470, 742, 487, 284], to: [470, 630, 146, 110] },
    ],
  },
  {
    id: 'southeast',
    name: 'Đông Nam Bộ',
    color: '#ff9f6b',
    provinces: ['vn-75', 'vn-79', 'vn-80'],
    // Đồng Nai, Hồ Chí Minh, Tây Ninh
  },
  {
    id: 'mekong-delta',
    name: 'Đồng bằng sông Cửu Long',
    color: '#8ecae6',
    provinces: ['vn-82', 'vn-86', 'vn-92', 'vn-91', 'vn-96'],
    // Đồng Tháp, Vĩnh Long, Cần Thơ, An Giang, Cà Mau
  },
];

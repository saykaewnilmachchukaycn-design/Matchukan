export type ZoneKey = 'front' | 'center' | 'left' | 'right';

export interface MapLocation {
  id: string;
  name: string;
  shortName: string;
  zone: ZoneKey;
  zoneLabel: string;
  position: [number, number, number];
  labelHeight: number;
  cameraOffset: [number, number, number];
  accentColor: string;
  description: string;
  highlights: string[];
}

export const ZONE_LABELS: Record<ZoneKey, string> = {
  front: 'ด้านหน้า (ทิศใต้)',
  center: 'โซนกลาง',
  left: 'โซนซ้าย',
  right: 'โซนขวา',
};

export const MAP_LOCATIONS: MapLocation[] = [
  // ด้านหน้า (ทิศใต้)
  {
    id: 'entrance',
    name: 'ประตูทางเข้าและป้ายศูนย์ฯ ชีววิถี',
    shortName: 'ป้ายศูนย์ฯ / ทางเข้า',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    position: [0, 0, 23],
    labelHeight: 5.5,
    cameraOffset: [0, 7, 15],
    accentColor: '#D97706',
    description:
      'ซุ้มประตูทางเข้าหลักด้านทิศใต้ พร้อมป้ายไม้แขวนเชือก "ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี" ต้อนรับผู้มาเยือนเข้าสู่แหล่งเรียนรู้เกษตรทฤษฎีใหม่',
    highlights: ['ป้ายไม้แขวนศูนย์การเรียนรู้ฯ', 'ประตูทางเข้าทิศใต้', 'แนวรั้วและไม้ดอกหน้าศูนย์'],
  },
  {
    id: 'welcome_sign',
    name: 'ป้ายยินดีต้อนรับ',
    shortName: 'ป้ายยินดีต้อนรับ',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    position: [5.5, 0, 16],
    labelHeight: 3.4,
    cameraOffset: [4, 5, 9],
    accentColor: '#EA580C',
    description:
      'จุดต้อนรับด้านหน้าซุ้มพวงชมพู แนะนำเส้นทางเดินชมฐานการเรียนรู้ต่างๆ ภายในศูนย์ชีววิถี',
    highlights: ['ป้ายไม้ต้อนรับ', 'พุ่มไม้ดอกสีสดใส'],
  },

  // โซนกลาง
  {
    id: 'pink_arch',
    name: 'ซุ้มพวงชมพูและดอกเก๊กฮวย',
    shortName: 'ซุ้มพวงชมพู',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [0, 0, 9.5],
    labelHeight: 5.2,
    cameraOffset: [6, 6, 12],
    accentColor: '#EC4899',
    description:
      'ซุ้มโค้งไม้ประดับดอกพวงชมพูบานสะพรั่งตลอดแนวทางเดินกลาง ขนาบข้างด้วยกระถางดอกเก๊กฮวยสีเหลืองทองสองแถวที่ส่งกลิ่นหอมสดชื่น',
    highlights: ['ซุ้มดอกพวงชมพู', 'กระถางดอกเก๊กฮวย 2 แถว', 'ทางเดินชมสวนกลาง'],
  },
  {
    id: 'em_plots',
    name: 'แปลงผักการใช้ EM',
    shortName: 'แปลงการใช้ EM',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [-11.5, 0, 6],
    labelHeight: 3.5,
    cameraOffset: [5, 8, 12],
    accentColor: '#16A34A',
    description:
      'แปลงสาธิตการปลูกผักปลอดสารพิษด้วยน้ำหมักจุลินทรีย์ประสิทธิภาพสูง (EM) เพื่อบำรุงดิน เร่งการเจริญเติบโต และลดการใช้สารเคมีอย่างยั่งยืน',
    highlights: ['แปลงใหญ่หมายเลข 18', 'แปลงยกระดับ 2 แปลง', 'ถังหมัก EM ชีวภาพ'],
  },
  {
    id: 'frog_pond',
    name: 'บ่อกบ',
    shortName: 'บ่อกบ',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [4.5, 0, -4],
    labelHeight: 3.4,
    cameraOffset: [4, 7, 10],
    accentColor: '#10B981',
    description:
      'บ่อเลี้ยงกบตามธรรมชาติในระบบนิเวศเกษตรพอเพียง มีใบบัวขนาดใหญ่เป็นร่มเงา พร้อมถังเก็บน้ำสีฟ้าสำหรับหมุนเวียนใช้อย่างประหยัด',
    highlights: ['บ่อเลี้ยงกบธรรมชาติ', 'ใบบัวขนาดใหญ่', 'ถังเก็บน้ำสำรอง'],
  },
  {
    id: 'center_fish_pond',
    name: 'บ่อปลา (โซนกลาง)',
    shortName: 'บ่อปลา (กลาง)',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [13, 0, -4],
    labelHeight: 3.6,
    cameraOffset: [5, 7, 10],
    accentColor: '#0284C7',
    description:
      'บ่อปลาน้ำจืดเพื่อการบริโภคและการเรียนรู้การประมงพื้นบ้าน มีท่าน้ำไม้สำหรับสังเกตการณ์และให้อาหารปลาอย่างใกล้ชิด',
    highlights: ['ฝูงปลาแหวกว่าย', 'ท่าน้ำไม้ชมปลา', 'ใบบัวและไม้น้ำ'],
  },
  {
    id: 'veg_garden',
    name: 'แปลงผักสวนครัว',
    shortName: 'แปลงผัก',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [11, 0, 6],
    labelHeight: 3.5,
    cameraOffset: [5, 8, 12],
    accentColor: '#65A30D',
    description:
      'แปลงผักผสมผสานทั้งกะหล่ำปลี แครอท ผักกาด และข้าวโพด พร้อมแปลงกระบะไม้และบัวรดน้ำสำหรับฝึกปฏิบัติการดูแลพืชผักประจำวัน',
    highlights: ['แปลงผักรวมหลากชนิด', 'กระบะปลูกผัก 2 แปลง', 'ผักปลอดสารพิษ'],
  },

  // โซนซ้าย
  {
    id: 'gazebo',
    name: 'ซุ้มรับรอง',
    shortName: 'ซุ้มรับรอง',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-11.5, 0, 17],
    labelHeight: 4.8,
    cameraOffset: [6, 6, 11],
    accentColor: '#B45309',
    description:
      'ศาลาไม้ทรงไทยหลังคากระเบื้องดินเผา สำหรับต้อนรับคณะศึกษาดูงาน นั่งพักผ่อน และแลกเปลี่ยนองค์ความรู้ปรัชญาเศรษฐกิจพอเพียง',
    highlights: ['ศาลาไม้หลังคาทรงไทย', 'ม้านั่งรับรองผู้มาเยือน', 'โคมไฟส่องสว่างยามค่ำ'],
  },
  {
    id: 'dragon_tea',
    name: 'แปลงชาเลือดมังกร',
    shortName: 'ชาเลือดมังกร',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-19.5, 0, 17],
    labelHeight: 3.4,
    cameraOffset: [4, 7, 10],
    accentColor: '#059669',
    description:
      'แปลงสมุนไพรพื้นบ้านปลูกต้นชาเลือดมังกรในกระบะไม้ยกระดับ ให้ความรู้เรื่องสรรพคุณสมุนไพรและการแปรรูปชาเพื่อสุขภาพ',
    highlights: ['ต้นชาเลือดมังกรสมุนไพร', 'กระบะปลูกยกระดับ', 'พุ่มไม้ประดับรอบแปลง'],
  },
  {
    id: 'three_ponds',
    name: 'บ่อปลาสามบ่อ',
    shortName: 'บ่อปลาสามบ่อ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-27.5, 0, 14],
    labelHeight: 3.8,
    cameraOffset: [10, 9, 13],
    accentColor: '#0EA5E9',
    description:
      'บ่อเลี้ยงปลา 3 บ่อเรียงลำดับตามแนวตะวันตก สำหรับแยกอนุบาลลูกปลา เลี้ยงปลาเศรษฐกิจ และกักเก็บน้ำไว้ใช้ในสวนมะม่วงใกล้เคียง',
    highlights: ['บ่อเลี้ยงปลา 3 ระยะ', 'ระบบกักเก็บน้ำสำรอง', 'กอหญ้าและใบบัว'],
  },
  {
    id: 'mango_grove',
    name: 'สวนต้นมะม่วง',
    shortName: 'ต้นมะม่วง',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-27.5, 0, -1],
    labelHeight: 6.2,
    cameraOffset: [10, 8, 12],
    accentColor: '#CA8A04',
    description:
      'แนวสวนไม้ผลและต้นมะม่วงออกผลสีเหลืองทอง พร้อมแนวต้นไม้กันลมด้านหลัง ช่วยสร้างความร่มรื่นและผลผลิตตามฤดูกาล',
    highlights: ['ต้นมะม่วงออกผลดก', 'แนวต้นไม้กันลม', 'ร่มเงาโซนตะวันตก'],
  },
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    shortName: 'โรงเพาะชำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-29, 0, -15],
    labelHeight: 5.0,
    cameraOffset: [5, 7, 12],
    accentColor: '#15803D',
    description:
      'เรือนเพาะชำกล้าไม้และเมล็ดพันธุ์ผักพื้นบ้าน ควบคุมแสงและความชื้นด้วยหลังคาโปร่งแสง เพื่อผลิตต้นกล้าคุณภาพแจกจ่ายให้ชุมชน',
    highlights: ['โต๊ะเพาะชำกล้าไม้', 'หลังคาโรงเรือนโปร่งแสง', 'คลังเมล็ดพันธุ์พืช'],
  },
  {
    id: 'compost',
    name: 'กองปุ๋ยหมัก',
    shortName: 'กองปุ๋ยหมัก',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-21.5, 0, -15],
    labelHeight: 3.6,
    cameraOffset: [4, 6, 10],
    accentColor: '#78350F',
    description:
      'ฐานเรียนรู้การเปลี่ยนเศษใบไม้ เศษอาหาร และมูลสัตว์ให้เป็นปุ๋ยหมักอินทรีย์คุณภาพสูง ลดขยะและคืนแร่ธาตุสู่ผืนดิน',
    highlights: ['คอกหมักปุ๋ยอินทรีย์', 'กองวัสดุหมักย่อยสลาย', 'อุปกรณ์พลิกกองปุ๋ย'],
  },
  {
    id: 'pig_pen',
    name: 'คอกหมู',
    shortName: 'คอกหมู',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-14, 0, -15],
    labelHeight: 4.8,
    cameraOffset: [4, 7, 12],
    accentColor: '#F43F5E',
    description:
      'คอกเลี้ยงหมูหลุมและโรงเรือนสีแดงน่ารัก ใช้มูลหมูและน้ำล้างคอกต่อยอดสู่การทำปุ๋ยหมักและก๊าซชีวภาพครบวงจร',
    highlights: ['โรงเรือนคอกหมู', 'หมูอารมณ์ดีในคอกฟาง', 'การจัดการของเสียครบวงจร'],
  },
  {
    id: 'microbe_bank',
    name: 'ธนาคารจุลินทรีย์',
    shortName: 'ธนาคารจุลินทรีย์',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-6.5, 0, -15],
    labelHeight: 5.0,
    cameraOffset: [3, 7, 12],
    accentColor: '#0D9488',
    description:
      'อาคารรวบรวมและขยายหัวเชื้อจุลินทรีย์สังเคราะห์แสง จุลินทรีย์หน่อกล้วย และน้ำหมักชีวภาพสำหรับใช้ในศูนย์และชุมชน',
    highlights: ['คลังหัวเชื้อจุลินทรีย์', 'ถังหมักและขวดเพาะเชื้อ', 'ถ่ายทอดสูตรน้ำหมัก'],
  },
  {
    id: 'chicken_coop',
    name: 'เล้าไก่',
    shortName: 'เล้าไก่',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [1, 0, -15],
    labelHeight: 4.6,
    cameraOffset: [3, 6, 11],
    accentColor: '#D97706',
    description:
      'เล้าไก่ไข่อารมณ์ดีแบบโปร่งสบาย เลี้ยงด้วยผักสวนครัวและรำข้าว ให้ผลผลิตไข่ไก่สดใหม่ทุกวันตามหลักพึ่งพาตนเอง',
    highlights: ['โรงเรือนตาข่ายโปร่ง', 'แม่ไก่และลูกเจี๊ยบ', 'รังไข่ไก่สด'],
  },
  {
    id: 'mushroom_house',
    name: 'โรงเพาะเห็ด',
    shortName: 'โรงเพาะเห็ด',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [8.5, 0, -15],
    labelHeight: 4.8,
    cameraOffset: [3, 7, 12],
    accentColor: '#DC2626',
    description:
      'โรงเรือนเพาะเห็ดนางฟ้า เห็ดขอน และเห็ดนานาชนิด ควบคุมความชื้นอย่างเหมาะสม พร้อมประติมากรรมเห็ดสีแดงน่ารักหน้าอาคาร',
    highlights: ['ชั้นวางก้อนเชื้อเห็ด', 'ระบบพ่นหมอกความชื้น', 'รูปปั้นเห็ดจุดแดงหน้าโรง'],
  },
  {
    id: 'old_house',
    name: 'บ้านพักเก่า',
    shortName: 'บ้านพักเก่า',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [16, 0, -15],
    labelHeight: 5.2,
    cameraOffset: [4, 7, 12],
    accentColor: '#166534',
    description:
      'เรือนไม้หลังคาเขียวแบบดั้งเดิม อนุรักษ์ไว้เป็นที่พักเจ้าหน้าที่ เก็บรวบรวมเครื่องมือเกษตรโบราณ และเปิดไฟอบอุ่นในยามค่ำคืน',
    highlights: ['บ้านพักหลังคาสีเขียว', 'ชานเรือนไม้ประดับดอกไม้', 'ไฟหน้าต่างอบอุ่นยามค่ำ'],
  },
  {
    id: 'restroom',
    name: 'ห้องน้ำ',
    shortName: 'ห้องน้ำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [23, 0, -15],
    labelHeight: 4.8,
    cameraOffset: [3, 7, 11],
    accentColor: '#0284C7',
    description:
      'อาคารห้องน้ำสะอาดถูกสุขลักษณะ แยกฝั่งชาย-หญิงชัดเจน พร้อมระบบบำบัดน้ำเสียชีวภาพก่อนระบายสู่พื้นที่สีเขียว',
    highlights: ['ห้องน้ำแยกชาย-หญิง', 'ทางเดินสะอาดปลอดภัย', 'ไฟส่องสว่างหน้าอาคาร'],
  },

  // โซนขวา
  {
    id: 'bamboo_trellis',
    name: 'โครงปลูกผักไม้ไผ่',
    shortName: 'โครงปลูกผัก',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [29, 0, -15],
    labelHeight: 5.0,
    cameraOffset: [-6, 7, 12],
    accentColor: '#84CC16',
    description:
      'ซุ้มโครงสร้างไม้ไผ่ท้องถิ่นสำหรับปลูกผักไม้เลื้อย เช่น บวบ ฟักเขียว และถั่วฝักยาว ช่วยใช้พื้นที่แนวตั้งอย่างคุ้มค่า',
    highlights: ['ซุ้มไม้ไผ่สานแข็งแรง', 'ไม้เลื้อยและผลผลิตห้อยระย้า', 'ประหยัดพื้นที่ปลูก'],
  },
  {
    id: 'big_tree',
    name: 'ต้นไม้ใหญ่และแปลงผักขั้นบันได',
    shortName: 'ต้นไม้ใหญ่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [30.5, 0, -5],
    labelHeight: 8.0,
    cameraOffset: [-11, 9, 12],
    accentColor: '#15803D',
    description:
      'ต้นไม้ใหญ่แผ่กิ่งก้านให้ร่มเงาเย็นสบายทางทิศตะวันออก เคียงข้างแปลงผักขั้นบันได แนวต้นทุเรียนเทศ และแนวรั้วไม้รอบศูนย์',
    highlights: ['ต้นไม้ใหญ่ร่มรื่น', 'ม้านั่งรอบโคนต้นไม้', 'แปลงผักและแนวต้นทุเรียนเทศ'],
  },
  {
    id: 'khlong_sai_kai',
    name: 'คลองไส้ไก่และป้ายแผนผัง',
    shortName: 'คลองไส้ไก่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [21, 0, 14],
    labelHeight: 3.8,
    cameraOffset: [-8, 8, 13],
    accentColor: '#0EA5E9',
    description:
      'คลองไส้ไก่ขุดคดเคี้ยวตามหลักภูมิสังคม เพื่อกระจายความชุ่มชื้นสู่ผิวดิน ปลูกต้นกล้วยริมตลิ่ง พร้อมสะพานไม้ข้ามคลองและป้ายแผนผังศูนย์',
    highlights: ['สายน้ำคลองไส้ไก่คดเคี้ยว', 'สะพานไม้และป้ายแผนผัง', 'ต้นกล้วยริมตลิ่งกักเก็บความชื้น'],
  },
];

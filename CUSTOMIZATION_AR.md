# 🎭 دليل التخصيص الكامل: إضافة صور وجوه الأصدقاء وشخصيات جديدة

هذا الدليل يشرح خطوة بخطوة كيفية تحويل لعبة **Friends Fighter** إلى لعبة قتال حقيقية ومضحكة بينك وبين أصدقائك عبر تركيب صور وجوههم الحقيقية بدقة عالية.

---

## 1. تجهيز صورة الوجه (Face Image Preparation)

للحصول على أفضل مظهر داخل اللعبة:
1. التقط صورة واضحة ومباشرة لوجه صديقك (من الأمام).
2. قم بإزالة الخلفية لجعلها شفافة (Transparent Background) باستخدام أي أداة أو موقع إزالة خلفية مجاني.
3. اضبط حجم الصورة لتكون مربعة (مثل 256×256 بكسل أو 128×128 بكسل).
4. احفظ الصورة بصيغة **PNG**.

---

## 2. المسارات المباشرة لصور الوجه

بدون تعديل أي كود برمجي، ضع الصور في المسارات التالية داخل المشروع:

- **وجه رامي (اللاعب الأول P1):**
  ```text
  public/assets/fighters/rami/face.png
  ```

- **وجه ياسين (اللاعب الثاني P2):**
  ```text
  public/assets/fighters/yassin/face.png
  ```

---

## 3. تعديل حجم وموقع وزاوية الوجه

إذا أردت تكبير الوجه أو تصغيره أو رفعه لأعلى أو أسفل، افتح الملف التالي:
`src/fighters/fighterDefinitions.ts`

ستجد كائن `faceConfig` لكل شخصية:

```typescript
export const RAMI_DEFINITION: FighterDefinition = {
  // ...
  faceConfig: {
    baseOffsetX: 0,      // الإزاحة الأفقية الأساسية (بالبكسل)
    baseOffsetY: -58,    // الإزاحة الرأسية (سالب تعني للأعلى فوق الجسم)
    scaleX: 0.65,        // مقياس العرض (0.65 = 65% من الحجم الأصلي)
    scaleY: 0.65,        // مقياس الطول
    baseRotation: 0,     // زاوية الدوران الأساسية بالدرجات
    
    // إزاحة مخصصة لكل حركة من حركات المقاتل:
    stateOffsets: {
      idle: { offsetX: 0, offsetY: -58, rotation: 0 },
      walking_forward: { offsetX: 4, offsetY: -56, rotation: 3 },
      walking_backward: { offsetX: -3, offsetY: -56, rotation: -2 },
      jumping: { offsetX: 0, offsetY: -62, rotation: 0 },
      crouching: { offsetX: 4, offsetY: -32, rotation: 5 },       // عند الانحناء ينزل الوجه
      blocking: { offsetX: -6, offsetY: -52, rotation: -6 },
      punching: { offsetX: 10, offsetY: -55, rotation: 4 },       // يندفع الوجه للأمام مع اللكمة
      kicking: { offsetX: -4, offsetY: -53, rotation: -4 },
      special: { offsetX: 12, offsetY: -54, rotation: 8 },        // زاوية خاصة مع الحركة الخارقة
      hurt: { offsetX: -12, offsetY: -52, rotation: -12 },        // تراجع وميلان عند تلقي ضربة
      knocked_down: { offsetX: -25, offsetY: -10, rotation: -80 },// سقوط الوجه على الأرض
      winning: { offsetX: 0, offsetY: -64, rotation: 0 },         // رفعة الرأس عند الفوز
      losing: { offsetX: -15, offsetY: -12, rotation: -70 },
    },
  },
  // ...
};
```

---

## 4. إضافة مقاتل ثالث جديد (مثال: صديقك "عمر" أو "طارق")

إذا أردت إضافة شخصية جديدة:

1. أنشئ مجلدًا جديدًا:
   ```text
   public/assets/fighters/omar/
   ```
2. ضع فيه صورة الوجه `face.png`.
3. في `src/fighters/fighterDefinitions.ts` أضف تعريف المقاتل الجديد:
```typescript
export const OMAR_DEFINITION: FighterDefinition = {
  id: 'omar',
  name: 'Omar',
  arabicName: 'عمر',
  subtitle: 'المقاتل الصاعق',
  themeColor: 0x8b5cf6,    // لون الزي البنفسجي
  secondaryColor: 0x6d28d9,
  accentColor: 0xfacc15,   // الحزام الذهبي
  headColor: 0xffdbac,
  speed: 300,
  jumpVelocity: -590,
  maxHealth: 100,
  defenseBlockMultiplier: 0.3,
  facePath: 'assets/fighters/omar/face.png',
  faceConfig: {
    baseOffsetX: 0,
    baseOffsetY: -58,
    scaleX: 0.65,
    scaleY: 0.65,
    baseRotation: 0,
    stateOffsets: {
      idle: { offsetX: 0, offsetY: -58, rotation: 0 },
      // ...
    },
  },
  attacks: {
    punch: { ...ATTACK_DEFINITIONS.punch, damage: 7 },
    kick: { ...ATTACK_DEFINITIONS.kick, damage: 11 },
    special: { ...ATTACK_DEFINITIONS.special, damage: 17, arabicName: 'الصاعقة الكبرى' },
  },
};
```

---

## 5. ميزات الأمان والمرونة

- **عدم التعطل:** إذا لم تكن صورة الوجه موجودة في المجلد، ستقوم اللعبة تلقائيًا برسم وجه رمزي لطيف وتستمر في العمل بسلاسة تامة.
- **تتبع الاتجاه (Auto-Flip):** عند دوران الشخصية لليمين أو لليسار، يقوم محرك `FaceAttachment` بقلب صورة الوجه تلقائيًا وعكس الإزاحات لتظل مائلة في الاتجاه الصحيح.
- **أوفلاين 100%:** اللعبة لا تقوم برفع صورك لأي مكان على الإطلاق وتعمل محليًا بالكامل.

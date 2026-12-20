export enum TransactionStatusEnum {
  PENDING = 'Pending',
  PAID = 'Paid',
  PARTIAL = 'Partially Paid',
  UNPAID = 'Unpaid',
  OVERDUE = 'Overdue',
  REFUNDED = 'Refunded',
}

export enum LedgerTypeEnum {
  REVENUE = 'Revenue',
  EXPENSE = 'Expense',
  ASSET = 'Asset',
  LIABILITY = 'Liability',
  EQUITY = 'Equity',
}

export enum LedgerNameEnum {
  STUDENTBILL = 'Student Bill',
  TEACHERBIL = 'Teacher Bill',
  GUARDIANBILL = 'Guardian Bill',
  CONTRACTORBILL = 'Contractor Bill',
}

export enum AudienceType {
  ALL = 'All',
  STUDENT = 'Student',
  GUARDIAN = 'Guardian',
  TEACHER = 'Teacher',
  CONTRACTOR = 'Contractor',
}

export enum StatusType {
  Active = 'Active',
  Pending = 'Pending',
  Inactive = 'Inactive',
  All = 'All',
}

export enum PeriodType {
  Daily = 'Daily',
  Monthly = 'Monthly',
  Termly = 'Termly',
  Yearly = 'Yearly',
}

export enum OTPType {
  OTP = 'otp',
  RESET_PASSWORD = 'reset_password',
}

export enum ApprovalStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export enum DeliveryStatus {
  SUCCESSFUL = 'Successful',
  FAILED = 'Failed',
  REJECTED = 'Rejected',
}

export enum CollectionStatus {
  SUBMITTED = 'Submitted',
  NOTSUBMITTED = 'Not Submitted',
}

export enum PriorityType {
  PRIORITY = 'Priority',
  ORDER = 'Order',
}

export enum ActionTypeEnum {
  INSERT = 'Insert',
  UPDATE = 'Update',
  DELETE = 'Delete',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  EXCUSED = 'excused',
}

export enum CalendarEventType {
  ACADEMIC = 'academic',
  EXAM = 'exam',
  HOLIDAY = 'holiday',
  MEETING = 'meeting',
  SPORTS = 'sports',
  EVENT = 'event',
  DEADLINE = 'deadline',
  OTHER = 'other',
}

export enum PaymentType {
  Partial = 'Partial',
  Full = 'Full',
  Advance = 'Advance',
  Deposit = 'Deposit',
  Prepayment = 'Prepayment',
  Overpayment = 'Overpayment',
}

export enum PaymentMethod {
  Cash = 'Cash',
  BankTransfer = 'Bank Transfer',
  MobileMoney = 'Mobile Money',
  Cheque = 'Cheque',
  CreditCard = 'Credit Card',
  DebitCard = 'Debit Card',
  OnlinePayment = 'Online Payment',
  Other = 'Other',
}
export enum BranchTypeEnum {
  HOSPITAL = 'Hospital',
  CLINIC = 'Clinic',
  PHARMACY = 'Pharmacy',
  LABORATORY = 'Laboratory',
  DIAGNOSTIC_CENTER = 'Diagnostic Center',
  MATERNITY = 'Maternity Home',
  OTHER = 'Other',
}

export enum AppointmentStatusEnum {
  SCHEDULED = 'Scheduled',
  CONFIRMED = 'Confirmed',
  CHECKED_IN = 'Checked In',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  NO_SHOW = 'No Show',
  RESCHEDULED = 'Rescheduled',
}

export enum AppointmentTypeEnum {
  CONSULTATION = 'Consultation',
  FOLLOW_UP = 'Follow Up',
  CHECK_UP = 'Check Up',
  LAB_TEST = 'Lab Test',
  VACCINATION = 'Vaccination',
  PROCEDURE = 'Procedure',
  ANTENATAL = 'Antenatal',
  EMERGENCY = 'Emergency',
  TELEMEDICINE = 'Telemedicine',
  OTHER = 'Other',
}

export enum AppointmentPriorityEnum {
  NORMAL = 'Normal',
  URGENT = 'Urgent',
  EMERGENCY = 'Emergency',
}

/** Physical form a medicine is supplied in */
export enum DosageFormEnum {
  TABLET = 'Tablet',
  CAPSULE = 'Capsule',
  SYRUP = 'Syrup',
  SUSPENSION = 'Suspension',
  SOLUTION = 'Solution',
  INJECTION = 'Injection',
  INFUSION = 'Infusion',
  CREAM = 'Cream',
  OINTMENT = 'Ointment',
  GEL = 'Gel',
  DROPS = 'Drops',
  INHALER = 'Inhaler',
  SPRAY = 'Spray',
  SUPPOSITORY = 'Suppository',
  PESSARY = 'Pessary',
  POWDER = 'Powder',
  SACHET = 'Sachet',
  LOZENGE = 'Lozenge',
  PATCH = 'Patch',
  OTHER = 'Other',
}

/** How a medicine is given */
export enum MedicineRouteEnum {
  ORAL = 'Oral',
  SUBLINGUAL = 'Sublingual',
  INTRAVENOUS = 'Intravenous',
  INTRAMUSCULAR = 'Intramuscular',
  SUBCUTANEOUS = 'Subcutaneous',
  TOPICAL = 'Topical',
  INHALATION = 'Inhalation',
  NASAL = 'Nasal',
  OPHTHALMIC = 'Ophthalmic',
  OTIC = 'Otic',
  RECTAL = 'Rectal',
  VAGINAL = 'Vaginal',
  TRANSDERMAL = 'Transdermal',
  OTHER = 'Other',
}

export enum CategoryTypeEnum {
  DRUG = 'Drug',
  LAB_TEST = 'Lab Test',
  SERVICE = 'Service',
  SUPPLY = 'Supply',
  EQUIPMENT = 'Equipment',
  EXPENSE = 'Expense',
  OTHER = 'Other',
}

export enum SpecimenTypeEnum {
  WHOLE_BLOOD = 'Whole Blood',
  SERUM = 'Serum',
  PLASMA = 'Plasma',
  URINE = 'Urine',
  STOOL = 'Stool',
  SWAB = 'Swab',
  SPUTUM = 'Sputum',
  CSF = 'CSF',
  SALIVA = 'Saliva',
  TISSUE = 'Tissue',
  SEMEN = 'Semen',
  OTHER = 'Other',
}

export enum LabSectionEnum {
  HAEMATOLOGY = 'Haematology',
  CLINICAL_CHEMISTRY = 'Clinical Chemistry',
  MICROBIOLOGY = 'Microbiology',
  SEROLOGY = 'Serology / Immunology',
  PARASITOLOGY = 'Parasitology',
  URINALYSIS = 'Urinalysis',
  HISTOPATHOLOGY = 'Histopathology',
  MOLECULAR = 'Molecular',
  BLOOD_BANK = 'Blood Bank',
  OTHER = 'Other',
}

export enum LabResultTypeEnum {
  NUMERIC = 'Numeric',
  TEXT = 'Text',
  POSITIVE_NEGATIVE = 'Positive/Negative',
  OPTIONS = 'Options',
}

export enum PharmacyOrderStatusEnum {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  READY = 'Ready',
  DISPENSED = 'Dispensed',
  CANCELLED = 'Cancelled',
}

export enum LabTestStatusEnum {
  ORDERED = 'Ordered',
  SAMPLE_COLLECTED = 'Sample Collected',
  SAMPLE_RECEIVED = 'Sample Received',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  VERIFIED = 'Verified',
  SAMPLE_REJECTED = 'Sample Rejected',
  CANCELLED = 'Cancelled',
}

export enum LabTestPriorityEnum {
  ROUTINE = 'Routine',
  URGENT = 'Urgent',
  STAT = 'STAT',
}

export enum LabResultFlagEnum {
  NORMAL = 'Normal',
  LOW = 'Low',
  HIGH = 'High',
  CRITICAL_LOW = 'Critical Low',
  CRITICAL_HIGH = 'Critical High',
  ABNORMAL = 'Abnormal',
}

export enum DayOfWeekEnum {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}

export enum ConsultationModeEnum {
  IN_PERSON = 'In Person',
  VIRTUAL = 'Virtual',
  BOTH = 'Both',
}

/** How a virtual appointment reaches the person (values match MeetingChannelEnum) */
export enum AppointmentContactTypeEnum {
  VIDEO = 'Video',
  AUDIO = 'Audio Call',
  CHAT = 'Chat',
}

/** How a meeting mode reaches the person */
export enum MeetingChannelEnum {
  /** At the facility */
  IN_PERSON = 'In Person',
  /** Clinician goes to the person */
  HOME_VISIT = 'Home Visit',
  VIDEO = 'Video',
  AUDIO = 'Audio Call',
  CHAT = 'Chat',
}

/** Channels where the person and clinician are not in the same place */
export const VIRTUAL_MEETING_CHANNELS: MeetingChannelEnum[] = [
  MeetingChannelEnum.VIDEO,
  MeetingChannelEnum.AUDIO,
  MeetingChannelEnum.CHAT,
];

export enum PartOfSpeechEnum {
  NOUN = 'Noun',
  PRONOUN = 'Pronoun',
  VERB = 'Verb',
  ADJECTIVE = 'Adjective',
  ADVERB = 'Adverb',
  PREPOSITION = 'Preposition',
  CONJUNCTION = 'Conjunction',
  INTERJECTION = 'Interjection',
  PHRASE = 'Phrase',
  OTHER = 'Other',
}

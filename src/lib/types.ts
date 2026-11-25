export type UserRole = "teacher" | "student";
export type UserStatus = "pending" | "approved" | "rejected";
export type SubmissionStatus = "submitted" | "late" | "graded";

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  birth_year: number | null;
  school_grade: string | null;
  name_locked: boolean;
  review_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClassItem {
  id: string;
  name: string;
  description: string | null;
  join_code: string;
  teacher_id: string;
  created_at: string;
  updated_at: string;
}

export interface ClassMember {
  id: string;
  class_id: string;
  student_id: string;
  status: UserStatus;
  joined_at: string;
  created_at: string;
}

export interface PendingRequestDetail {
  member_id: string;
  class_id: string;
  class_name: string;
  student_id: string;
  full_name: string;
  school_grade: string | null;
  birth_year: number | null;
  joined_at: string;
  review_note: string | null;
}

export interface Lesson {
  id: string;
  class_id: string;
  title: string;
  content: string | null;
  topic?: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  class_id: string;
  title: string;
  description: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  text: string | null;
  file_paths: string[];
  submitted_at: string;
  status: SubmissionStatus;
  created_at: string;
  updated_at: string;
}

export interface RubricCriterion {
  score: number;
  max: number;
  comment?: string;
}

export interface LiteratureRubric {
  noi_dung: RubricCriterion;
  dien_dat: RubricCriterion;
  lap_luan: RubricCriterion;
  chinh_ta: RubricCriterion;
}

export interface Feedback {
  id: string;
  submission_id: string;
  comment: string | null;
  score: number | null;
  rubric: LiteratureRubric | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  class_id: string;
  content: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TeacherNote {
  id: string;
  student_id: string;
  note: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ClassSchedule {
  id: string;
  class_id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room_or_link: string | null;
  created_at: string;
  class_name?: string;
}

export interface ScoreProgressPoint {
  assignmentId: string;
  assignmentTitle: string;
  submittedAt: string;
  score: number;
}


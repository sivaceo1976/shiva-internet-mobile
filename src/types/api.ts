export interface ServiceDocument {
  id: string;
  service_id: string;
  label: string;
  description: string;
  is_mandatory: boolean;
  allowed_formats: string;
  max_size_mb: number;
  sort_order: number;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  description: string;
  fee_inr: number;
  processing_time: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  documents: ServiceDocument[];
}

export interface ServicesApiResponse {
  services: ServiceItem[];
}

export interface CachedServicesPayload {
  services: ServiceItem[];
  fetchedAt: number;
}

export type PrintColorMode = 'bw' | 'color';
export type PrintSideMode = 'single' | 'double';

export interface SelectedPrintFile {
  id: string;
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
  isImage: boolean;
  source: 'document' | 'gallery' | 'camera' | 'share';
}

export interface PrintDropJob {
  id: string;
  original_name: string;
  job_code: string;
}

export interface PrintDropApiResponse {
  jobs: PrintDropJob[];
  emailSent?: boolean;
  warning?: string;
}

export type ApplicationStatus =
  | 'Pending'
  | 'In Progress'
  | 'Completed'
  | 'Rejected'
  | 'Error'
  | (string & {});

export interface TrackedDocument {
  id: string;
  service_document_id: string;
  document_label: string;
  file_name: string;
  file_size_bytes: number;
  download_token?: string;
}

export interface TrackedApplication {
  id: string;
  tracking_id: string;
  service_title_snapshot: string;
  status: ApplicationStatus;
  payment_status?: string;
  has_completed_doc?: boolean;
  completed_doc_download_token?: string;
  applicant_name?: string;
  mobile?: string;
  total_amount_inr?: number;
  updated_at?: string;
  admin_remarks?: string;
  documents?: TrackedDocument[];
}

export interface TrackOrderApiResponse {
  application: TrackedApplication;
}

export interface RecentTrackEntry {
  trackingId: string;
  serviceTitle: string;
  status: ApplicationStatus;
  checkedAt: number;
}

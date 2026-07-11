export interface Chat {
  _id: string;
  messages: any[];
  createdAt: string;
  updatedAt: string;
  title?: string;
  active?: boolean;
}

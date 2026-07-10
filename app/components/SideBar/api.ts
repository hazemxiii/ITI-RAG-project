"use server";
import { Chat } from "./types";

// Replace with a real API call later
export async function getChats(): Promise<Chat[]> {
  return Promise.resolve([
    {
      id: "1",
      title: "تحليل كلمة 'فعل'",
      active: true,
    },
    {
      id: "2",
      title: "الأوزان الصرفية",
    },
    {
      id: "3",
      title: "قواعد النحو الكوفي",
    },
  ]);
}

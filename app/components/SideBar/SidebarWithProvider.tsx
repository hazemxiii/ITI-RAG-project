"use client";

import Sidebar from "./SideBar";
import { useChatContext } from "../../contexts/ChatContext";

export default function SidebarWithProvider() {
  const { selectedChatId, setSelectedChatId } = useChatContext();

  return (
    <Sidebar 
      onChatSelect={setSelectedChatId}
      selectedChatId={selectedChatId}
    />
  );
}

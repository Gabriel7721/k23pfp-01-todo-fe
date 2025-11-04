import TodoRow, { Todo } from "@/components/TodoRow";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <TodoRow
      item={{
        id: "",
        title: "",
        done: false,
        createdAt: 0,
      }}
      onToggle={function (t: Todo): void {
        throw new Error("Function not implemented.");
      }}
      onDelete={function (t: Todo): void {
        throw new Error("Function not implemented.");
      }}
    />
  );
}

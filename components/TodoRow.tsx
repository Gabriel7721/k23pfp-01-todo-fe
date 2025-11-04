import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
};

export default function TodoRow({
  item,
  onToggle,
  onDelete,
}: {
  item: Todo;
  onToggle: (t: Todo) => void;
  onDelete: (t: Todo) => void;
}) {
  return (
    <View style={s.card}>
      <View style={{ flex: 1 }}>
        <Text>
          {item.done ? "✅" : "❌"} {item.title}
        </Text>
        <Text>{new Date(item.createdAt).toLocaleString()}</Text>
      </View>
      <View>
        <Pressable onPress={() => onToggle(item)}>
          <Text style={s.primary}>{item.done ? "Undo" : "Done"}</Text>
        </Pressable>
        <Pressable onPress={() => onDelete(item)}>
          <Text style={s.danger}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  title: { fontWeight: "600" },
  meta: { color: "#666", fontSize: 12 },
  primary: { color: "#2563eb" },
  danger: { color: "red" },
});

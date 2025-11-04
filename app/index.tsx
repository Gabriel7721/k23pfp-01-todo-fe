import TodoRow, { Todo } from "@/components/TodoRow";
import { api, clearToken, setToken } from "@/lib/api";
import { useCallback, useEffect, useReducer, useState } from "react";
import {
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

type State = { items: Todo[] };
type Action =
  | { type: "SET"; items: Todo[] }
  | { type: "ADD"; item: Todo; prepend?: boolean }
  | { type: "UPDATE"; id: string; patch: Partial<Todo> }
  | { type: "REPLACE"; id: string; item: Todo }
  | { type: "REMOVE"; id: string }
  | { type: "RESET" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET":
      return { items: action.items };
    case "ADD":
      return action.prepend
        ? { items: [action.item, ...state.items] }
        : { items: [...state.items, action.item] };
    case "UPDATE":
      return {
        items: state.items.map((t) =>
          t.id === action.id ? { ...t, ...action.patch } : t
        ),
      };
    case "REPLACE":
      return {
        items: state.items.map((t) => (t.id === action.id ? action.item : t)),
      };
    case "REMOVE":
      return {
        items: state.items.filter((t) => t.id !== action.id),
      };
    case "RESET":
      return { items: [] };
    default:
      return state;
  }
}

export default function Index() {
  const [email, setEmail] = useState("u1@gmail.com");
  const [password, setPassword] = useState("demo");
  const [token, setTokenState] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [state, dispatch] = useReducer(reducer, { items: [] });

  const login = useCallback(async () => {
    try {
      const res = await api.post("/api/auth/login", { email, password });
      await setToken(res.data.token);
      setTokenState(res.data.token);
    } catch (error: any) {
      alert(error?.response?.data?.error || "Login FAILED!!!!!");
    }
  }, [email, password]);

  const logout = useCallback(async () => {
    await clearToken();
    setTokenState(null);
    dispatch({ type: "RESET" });
  }, []);

  const loadTodos = useCallback(async () => {
    try {
      const res = await api.get("/api/todos");
      dispatch({ type: "SET", items: res.data.data });
    } catch {}
  }, []);

  const addTodo = useCallback(async () => {
    const t = title.trim();
    if (!t) return;
    const optimistic: Todo = {
      id: `tmp-${Date.now()}`,
      title: t,
      done: false,
      createdAt: Date.now(),
    };
    dispatch({ type: "ADD", item: optimistic, prepend: true });
    setTitle("");
    try {
      const res = await api.post("/api/todos", { title: t });
      dispatch({ type: "REPLACE", id: optimistic.id, item: res.data.data });
    } catch {
      dispatch({ type: "REMOVE", id: optimistic.id });
    }
  }, [title]);

  const toggle = useCallback(async (todo: Todo) => {
    dispatch({ type: "UPDATE", id: todo.id, patch: { done: !todo.done } });
    try {
      const res = await api.patch(`/api/todos/${todo.id}`, {
        done: !todo.done,
      });
      dispatch({ type: "REPLACE", id: todo.id, item: res.data.data });
    } catch {
      dispatch({ type: "UPDATE", id: todo.id, patch: { done: !todo.done } });
    }
  }, []);

  const remove = useCallback(
    async (todo: Todo) => {
      const snapshot = state.items;
      dispatch({ type: "REMOVE", id: todo.id });
      try {
        await api.delete(`/api/todos/${todo.id}`);
      } catch {
        dispatch({ type: "SET", items: snapshot });
      }
    },
    [state.items]
  );

  useEffect(() => {
    if (token) loadTodos;
  }, [token, loadTodos]);

  return (
    <SafeAreaView style={s.wrap}>
      <Text style={s.h1}>Expo App - Todos</Text>

      {!token ? (
        <View style={s.gap}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            autoCapitalize="none"
            style={s.input}></TextInput>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            style={s.input}></TextInput>
          <Button onPress={login} title="Login" />
        </View>
      ) : (
        <View style={s.row}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="New todo..."
            style={[s.input, { flex: 1 }]}
          />
          <Button title="Add" onPress={addTodo} />
        </View>
      )}
      <FlatList
        data={state.items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TodoRow item={item} onToggle={toggle} onDelete={remove} />
        )}
      />
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  list: { gap: 8, paddingVertical: 8 },
  wrap: { flex: 1, padding: 16, gap: 12 },
  h1: { fontSize: 22, fontWeight: "700" },
  gap: { gap: 8 },
  input: { borderWidth: 1, padding: 8, borderRadius: 8 },
  row: { flexDirection: "row", gap: 8, borderRadius: 8 },
});

import { useCallback, useEffect, useState } from "react";
import { getUsers } from "./services";
import type { Users } from "../../types/users";
import { messageError } from "../../utils/erroMessage";
import { Mail, Smartphone } from "lucide-react";
import UsersForm from "./UsersForm";
import Modal from "../../component/modal";

type ModalMode = "create" | "edit" | "delete" | null;

export default function UsersPage() {
  const [users, setUsers] = useState<Users[]>([]);
  const [erroList, setErroList] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [userSelected, setUserSelected] = useState<Users | null>(null);

  const hasUsers = users.length > 0;

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await getUsers());
      setErroList("");
    } catch (e) {
      setErroList(messageError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function openRegisterModal() {
    setUserSelected(null);
    setModalMode("create");
  }

  function closeModal() {
    setUserSelected(null);
    setModalMode(null);
  }

  return (
    <section className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto py-6 px-10">
        <div className="flex justify-between items-center py-8">
          <h1 className="text-2xl">Cadastro de Usuários</h1>
          <button
            onClick={openRegisterModal}
            className="py-3 px-6 bg-pink-500 hover:bg-pink-600 transition cursor-pointer rounded-xl"
          >
            Novo Usuário
          </button>
        </div>

        <Modal
          isOpen={modalMode !== null}
          onClose={closeModal}
          title={
            modalMode === "create"
              ? "Novo Usuário"
              : modalMode === "edit"
                ? "Editar usuário"
                : "Deletar usuário"
          }
          showIcon={false}
          message="Cadastre seu novo usuário!!"
        >
          {(modalMode === "create" || modalMode === "edit") && (
            <UsersForm
              onUserCreated={() => {
                loadUsers();
                closeModal();
              }}
              onCancel={closeModal}
            />
          )}
        </Modal>

        {loading && (
          <div className="flex items-center gap-4 justify-center">
            <div className="w-6 h-6 border-4 rounded-full border-t-white border-pink-400 animate-spin" />
            <p>Carregando...</p>
          </div>
        )}
        {erroList && <p className="bg-red-400 text-center py-1">{erroList}</p>}
        {!loading && !erroList && !hasUsers && (
          <p className="text-center">Nenhum usuário cadastrado</p>
        )}

        {!erroList && !loading && hasUsers && (
          <div className="border border-slate-800 bg-slate-900 p-6 rounded-xl">
            <h3 className="text-lg mb-6">Usuários cadastrados</h3>
            <ul className="flex flex-col gap-3">
              {users.map((p) => (
                <li
                  key={p.id}
                  className="border border-slate-800 p-4 rounded-xl"
                >
                  <p className="font-semibold mb-1 flex items-center gap-2">
                    {p.nome}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.role === "admin" ? "bg-pink-500/20 text-pink-400" : "bg-slate-700 text-slate-300"
                      }`}>
                      {p.role === "admin" ? "Admin" : "Usuário"}
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 flex gap-2 items-center">
                    <span>
                      <Smartphone size={15} />
                    </span>
                    {p.telefone}
                  </p>
                  <p className="text-sm text-gray-400 flex gap-2 items-center">
                    <span>
                      <Mail size={15} />
                    </span>
                    {p.email}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

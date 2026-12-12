import { useEffect, useState } from "react";
import { Mail, Smartphone } from "lucide-react";
import { deleteUser, getUsers } from "../../services/users";
import { useAuth } from "../../hooks/useAuth";
import type { Users } from "../../types/users";
import { messageError } from "../../utils/erroMessage";
import UsersForm from "./UsersForm";
import Dropdown from "../../component/dropdown";
import Modal from "../../component/modal";

type ModalMode = "create" | "delete" | null;

const MODAL_TITLES = {
  create: "Novo usuário",
  delete: "Excluir usuário",
} as const;

const MODAL_MESSAGES = {
  create: "Cadastre um novo usuário.",
  delete: "Esta ação não pode ser desfeita.",
} as const;

export default function UsersPage() {
  const { user: me } = useAuth();

  // lista
  const [users, setUsers] = useState<Users[]>([]);
  const [loading, setLoading] = useState(true);
  const [erroList, setErroList] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [userSelected, setUserSelected] = useState<Users | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [erroModal, setErroModal] = useState("");

  const hasUsers = users.length > 0;

  // Única busca de usuários: roda na abertura e sempre que reloadKey muda
  useEffect(() => {
    let active = true;

    async function fetchUsers() {
      try {
        const data = await getUsers();
        if (!active) return;
        setUsers(data);
        setErroList("");
      } catch (e) {
        if (!active) return;
        setErroList(messageError(e));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchUsers();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function reloadUsers() {
    setReloadKey((k) => k + 1);
  }

  function openCreateModal() {
    setUserSelected(null);
    setErroModal("");
    setModalMode("create");
  }

  function openDeleteModal(user: Users) {
    setUserSelected(user);
    setErroModal("");
    setModalMode("delete");
  }

  function closeModal() {
    setModalMode(null);
    setUserSelected(null);
    setErroModal("");
  }

  function handleUserCreated() {
    reloadUsers();
    closeModal();
  }

  async function confirmDelete() {
    if (!userSelected) return;

    setDeleting(true);
    setErroModal("");

    try {
      await deleteUser(userSelected.id);
      reloadUsers();
      closeModal();
    } catch (e) {
      setErroModal(messageError(e));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto py-6 px-10">
        <div className="flex justify-between items-center py-8">
          <h1 className="text-2xl">Cadastro de Usuários</h1>

          <button
            onClick={openCreateModal}
            className="py-3 px-6 bg-pink-500 hover:bg-pink-600 transition cursor-pointer rounded-xl"
          >
            Novo Usuário
          </button>
        </div>

        <Modal
          isOpen={modalMode !== null}
          onClose={closeModal}
          title={modalMode ? MODAL_TITLES[modalMode] : ""}
          message={modalMode ? MODAL_MESSAGES[modalMode] : ""}
          showIcon={false}
        >
          {modalMode === "create" && (
            <UsersForm
              onUserCreated={handleUserCreated}
              onCancel={closeModal}
            />
          )}

          {modalMode === "delete" && userSelected && (
            <div className="space-y-4 mt-4">
              <p>
                Deseja excluir <strong>{userSelected.nome}</strong>? Os produtos
                cadastrados por essa conta também serão apagados.
              </p>

              {erroModal && <div className="text-red-500">{erroModal}</div>}

              <div className="flex gap-4 w-full">
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="w-full bg-red-600 hover:bg-red-500 transition py-3 px-8 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {deleting ? "Excluindo..." : "Excluir"}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={deleting}
                  className="w-full bg-slate-900 hover:bg-slate-800 transition py-3 px-8 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  Cancelar
                </button>
              </div>
            </div>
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

        {!loading && !erroList && hasUsers && (
          <div className="border border-slate-800 bg-slate-900 p-6 rounded-xl">
            <h3 className="text-lg mb-6">Usuários cadastrados</h3>

            <ul className="flex flex-col gap-3">
              {users.map((u) => (
                <li
                  key={u.id}
                  className="border border-slate-800 p-4 rounded-xl"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-semibold mb-1 flex items-center gap-2">
                      {u.nome}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${u.role === "admin"
                          ? "bg-pink-500/20 text-pink-400"
                          : "bg-slate-700 text-slate-300"
                          }`}
                      >
                        {u.role === "admin" ? "Admin" : "Usuário"}
                      </span>
                    </p>
                    <div>
                      <Dropdown onDelete={() => { openDeleteModal(u) }} onEdit={() => { }} />
                      {/* <div className="flex gap-3">
                          {u.id !== me?.id && (
                            <button
                              onClick={() => openDeleteModal(u)}
                              className="cursor-pointer text-red-400 hover:text-red-300"
                            >
                              Excluir
                            </button>
                          )}
                        </div> */}

                    </div>

                  </div>

                  <p className="text-xs text-gray-400 flex gap-2 items-center">
                    <Smartphone size={15} />
                    {u.telefone}
                  </p>

                  <p className="text-sm text-gray-400 flex gap-2 items-center">
                    <Mail size={15} />
                    {u.email}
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

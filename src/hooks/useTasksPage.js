import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { clearToken, clearAuth, getUser } from "../auth";

import { getTasks, createTask as createTaskApi, updateTaskStatus, deleteTaskById } from "../api/tasks_api";
import { getMembers, addMember as addMemberApi } from "../api/members_api";

export function useTasksPage() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const user = getUser();
    const roomName = location.state?.roomName;
    const myAccess = location.state?.myAccess;

    const [tasks, setTasks] = useState([]);
    const [taskName, setTaskName] = useState("");
    const [loading, setLoading] = useState(true);

    const [members, setMembers] = useState([]);
    const [myAccessApi, setMyAccessApi] = useState("");
    const [membersLoading, setMembersLoading] = useState(true);
    const [memberShow, setMemberShow] = useState(false);

    const [memberUsername, setMemberUsername] = useState("");
    const [memberAccess, setMemberAccess] = useState("VIEW");
    const [memberMsg, setMemberMsg] = useState("");

    const [taskError, setTaskError] = useState("");
    const [membersError, setMembersError] = useState("");
    const [addMemberError, setAddMemberError] = useState("");

    function toggleMembers() {
        setMemberShow((v) => !v);
    }

    async function loadTasks() {
        try {
            setLoading(true);
            const data = await getTasks(roomId);
            setTasks(data.tasks || []);
        } catch (err) {
            setTaskError(err?.response?.data?.error || "Failed to load tasks");

            if (err?.response?.status === 401) {
                clearToken();
                navigate("/login");
            }
            if (err?.response?.status === 403) {
                navigate("/rooms");
            }
        } finally {
            setLoading(false);
        }
    }

    async function loadMembers() {
        try {
            setMembersLoading(true);
            const data = await getMembers(roomId);
            setMembers(data.members || []);
            setMyAccessApi(data.myAccess || "");
        } catch (err) {
            setMembersError(err?.response?.data?.error || "Failed to load members");

            if (err?.response?.status === 401) {
                clearAuth();
                navigate("/login");
            }
            if (err?.response?.status === 403) {
                navigate("/rooms");
            }
        } finally {
            setMembersLoading(false);
        }
    }

    async function addMember() {
        if (!memberUsername.trim()) return;

        try {
            setMemberMsg("");
            await addMemberApi(roomId, memberUsername, memberAccess);
            setMemberUsername("");
            setMemberAccess("VIEW");
            setMemberMsg("Member added");
            await loadMembers();
        } catch (err) {
            setAddMemberError(err?.response?.data?.error || "Failed to add member");
        }
    }

    async function createTask() {
        if (!taskName.trim()) return;

        try {
            await createTaskApi(roomId, taskName);
            setTaskName("");
            await loadTasks();
        } catch (err) {
            setTaskError(err?.response?.data?.error || "Failed to create task");
        }
    }

    async function setStatus(taskId, status) {
        try {
            await updateTaskStatus(roomId, taskId, status);
            await loadTasks();
        } catch (err) {
            setTaskError(err?.response?.data?.error || "Failed to update task");
        }
    }

    async function deleteTask(taskId) {
        try {
            await deleteTaskById(roomId, taskId);
            await loadTasks();
        } catch (err) {
            if (err?.response?.status === 404) {
                await loadTasks();
                return;
            }
            setTaskError(err?.response?.data?.error || "Failed to delete task");
        }
    }

    function logout() {
        clearToken();
        navigate("/login");
    }

    useEffect(() => {
        loadTasks();
        loadMembers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId]);

    return {
        roomId,
        roomName,
        myAccess,
        user,

        tasks,
        taskName,
        setTaskName,
        loading,

        setStatus,
        createTask,
        deleteTask,

        members,
        myAccessApi,
        membersLoading,

        memberShow,
        toggleMembers,

        memberUsername,
        setMemberUsername,
        memberAccess,
        setMemberAccess,
        memberMsg,
        addMember,
        taskError,
        membersError,
        addMemberError,

        logout,
        goBack: () => navigate("/rooms"),
    };
}

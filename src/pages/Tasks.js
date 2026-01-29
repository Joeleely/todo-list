import { useTasksPage } from "../hooks/useTasksPage";

export default function Tasks() {
    const {
        roomId,
        roomName,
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
        goBack,
    } = useTasksPage();

    return (
        <div className="page">
            <div className="topbar">
                <div>
                    <h2>{roomName || "Tasks"}</h2>
                    <div className="subtle">Room ID: {roomId}</div>
                </div>
                <div className="topbar-actions">
                    <button onClick={goBack}>Back</button>
                    <button onClick={logout}>Logout</button>
                </div>
            </div>

            <button className="button-member" onClick={toggleMembers}>show member</button>

            {memberShow && (
                <div className="member-list-card">
                    <div className="member-list-head">
                        <div className="member-title">Members</div>
                        <div className="subtle">{myAccessApi ? `Your role: ${myAccessApi}` : ""}</div>
                    </div>

                    {membersLoading ? (
                        <div className="subtle">Loading members...</div>
                    ) : (
                        <div className="member-list">
                            {members.map((m) => (
                                <div key={m.userId} className="member-row">
                                    <div className="member-left">
                                        <div className="member-name">{m.name || m.username || "Unknown"}</div>
                                        <div className="subtle">@{m.username || "-"}</div>
                                    </div>

                                    <div className={`role-pill role-${String(m.access).toLowerCase()}`}>{m.access}</div>
                                </div>
                            ))}
                            {members.length === 0 ? <div className="subtle">No members</div> : null}
                            {membersError && <div className="form-error">{membersError}</div>}
                        </div>
                    )}
                </div>
            )}

            {myAccessApi === "LEAD" ? (
                <div className="member-card">
                    <div className="member-head">
                        <div>
                            <div className="member-title">Add user to this room</div>
                        </div>
                    </div>

                    <div className="member-form">
                        <input
                            placeholder="Username (e.g. joe)"
                            value={memberUsername}
                            onChange={(e) => setMemberUsername(e.target.value)}
                        />

                        <select value={memberAccess} onChange={(e) => setMemberAccess(e.target.value)}>
                            <option value="VIEW">VIEW</option>
                            <option value="CO_LEAD">CO_LEAD</option>
                            <option value="LEAD">LEAD</option>
                        </select>

                        <button onClick={addMember}>Add</button>
                    </div>

                    {memberMsg ? <div className="member-msg">{memberMsg}</div> : null}
                    {addMemberError && <div className="form-error">{addMemberError}</div>}
                </div>
            ) : null}

            <div className="input-row">
                <input
                    placeholder="Create new task"
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                />
                <button className="primary" onClick={createTask}>Create</button>
            </div>
            {taskError && <div className="form-error">{taskError}</div>}

            {loading ? (
                <p className="muted">Loading...</p>
            ) : (
                <div className="task-list">
                    {tasks.map((t) => (
                        <div key={t.taskId} className="room-card">
                            <div className="task-item">
                                <div>
                                    <div className="task-title">
                                        <span>{t.taskName}</span>
                                        <span className={`badge badge-${String(t.status).toLowerCase()}`}>{t.status}</span>
                                    </div>
                                    <div className="subtle">Status: {t.status}</div>
                                </div>

                                <div className="task-actions">
                                    <button onClick={() => setStatus(t.taskId, "PENDING")}>P</button>
                                    <button onClick={() => setStatus(t.taskId, "IN_PROGRESS")}>IP</button>
                                    <button onClick={() => setStatus(t.taskId, "COMPLETE")}>C</button>

                                    <button
                                        className="danger"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteTask(t.taskId);
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                    ))}
                    {tasks.length === 0 && <p className="subtle">No tasks yet. Add one above.</p>}
                </div>
            )}
        </div>
    );
}

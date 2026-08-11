
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./PerformerRequest.css";

const API_URL = "http://localhost:5000/performer/getPerformers";

const PerformerRequest = () => {
    const [performers, setPerformers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [sort, setSort] = useState("NEWEST");

    const limit = 10;

    const fetchPerformers = async () => {
        try {
            setLoading(true);

            const response = await axios.get(API_URL, {
                params: {
                    page,
                    limit,
                    search,
                    status,
                    sort
                }
            });

            setPerformers(response.data.performers);
            setTotalPages(response.data.totalPages);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchPerformers();
        }, 400);

        return () => clearTimeout(timer);
    }, [page, status, sort, search]);

    const approvePerformer = async (id) => {
        try {
            await axios.patch(
                `http://localhost:5000/admin/performerStatus/${id}`,
                {
                    status: "APPROVED"
                }
            );
            alert('Performer request has been confirmed')
            fetchPerformers();
        } catch (err) {
            console.log(err);
        }
    };

    const cancelPerformer = async (id) => {
        try {
            await axios.patch(
                `http://localhost:5000/admin/performerStatus/${id}`,
                {
                    status: "REJECTED"
                }
            );
            alert('Performer request has been cancelled')
            fetchPerformers();
        } catch (error) {
              
        console.log("FULL ERROR:", error);
        }
    };

return (
    <div className="page-wrapper">

        {/* =========================================
            PAGE TITLE
        ========================================== */}

        <h1 className="page-title">
            PERFORMER REQUESTS
        </h1>

        <p className="page-subtitle">
            Review and manage performer requests submitted by performers.
        </p>


        {/* =========================================
            FILTER BAR
        ========================================== */}

        <div className="filter-bar">

            {/* Search */}

            <input
                type="text"
                placeholder="Search performer..."
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                }}
            />


            {/* Status Filter */}

            <select
                value={status}
                onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                }}
            >
                <option value="ALL">
                    All Status
                </option>

                <option value="PENDING">
                    Pending
                </option>

                <option value="APPROVED">
                    Approved
                </option>

                <option value="REJECTED">
                    Rejected
                </option>

            </select>


            {/* Sort */}

            <select
                value={sort}
                onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                }}
            >
                <option value="NEWEST">
                    Newest First
                </option>

                <option value="OLDEST">
                    Oldest First
                </option>

                <option value="AZ">
                    Name A-Z
                </option>

            </select>

        </div>


        {/* =========================================
            PERFORMER CARDS
        ========================================== */}

        {
            loading ? (

                <div className="empty-state">
                    Loading Requests...
                </div>

            ) : performers.length === 0 ? (

                <div className="empty-state">
                    No Performer Requests Found
                </div>

            ) : (

                <div className="event-list">

                    {
                        performers.map((performer) => (

                            <div
                                className="event-card"
                                key={performer._id}
                            >

                                {/* =====================================
                                    STATUS BADGE
                                ====================================== */}

                                <div
                                    className={`status ${performer.status.toLowerCase()}`}
                                >
                                    {performer.status}
                                </div>


                                {/* =====================================
                                    PERFORMER DETAILS
                                ====================================== */}

                                <div className="details">

                                    <div>
                                        <span>
                                            Performer
                                        </span>

                                        <p>
                                            {performer.name}
                                        </p>
                                    </div>


                                    <div>
                                        <span>
                                            Email
                                        </span>

                                        <p>
                                            {performer.email}
                                        </p>
                                    </div>


                                    <div>
                                        <span>
                                            Performance
                                        </span>

                                        <p>
                                            {performer.talent}
                                        </p>
                                    </div>


                                    <div>
                                        <span>
                                            BIO
                                        </span>

                                        <p>
                                            {performer.bio}
                                        </p>
                                    </div>


                                    <div>
                                        <span>
                                            Portfolio
                                        </span>

                                        <p>
                                            {performer.portfolioLink}
                                        </p>
                                    </div>

                                </div>


                                {/* =====================================
                                    ACTION BUTTONS
                                ====================================== */}

                                <div className="button-group">

                                    {/* PENDING */}

                                    {performer.status === "PENDING" && (
                                        <>
                                            <button
                                                className="approve-btn"
                                                onClick={() =>
                                                    approvePerformer(
                                                        performer._id
                                                    )
                                                }
                                            >
                                                Approve
                                            </button>


                                            <button
                                                className="cancel-btn"
                                                onClick={() =>
                                                    cancelPerformer(
                                                        performer._id
                                                    )
                                                }
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}


                                    {/* APPROVED */}

                                    {performer.status === "APPROVED" && (

                                        <button
                                            className="approved-btn"
                                            disabled
                                        >
                                            ✓ Approved
                                        </button>

                                    )}


                                    {/* REJECTED */}

                                    {performer.status === "REJECTED" && (

                                        <button
                                            className="cancelled-btn"
                                            disabled
                                        >
                                            ✕ Cancelled
                                        </button>

                                    )}

                                </div>

                            </div>

                        ))
                    }

                </div>

            )
        }


        {/* =========================================
            PAGINATION
        ========================================== */}

        <div className="pagination">

            <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
            >
                Previous
            </button>


            <span>
                Page {page} of {totalPages}
            </span>


            <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
            >
                Next
            </button>

        </div>

    </div>
);

};

export default PerformerRequest;


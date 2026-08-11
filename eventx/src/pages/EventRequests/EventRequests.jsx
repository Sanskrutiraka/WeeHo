import React, { useEffect, useState } from "react";
import axios from "axios";
import "./EventRequests.css";

const API_URL = "http://localhost:5000/events/getEvents";

const EventRequests = () => {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [sort, setSort] = useState("NEWEST");

    const limit = 10;

    const fetchEvents = async () => {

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

            setEvents(response.data.events);
            setTotalPages(response.data.totalPages);

        }
        catch (err) {
            console.log(err);
        }
        finally {
            setLoading(false);
        }

    };

    useEffect(() => {

        const timer = setTimeout(() => {
            fetchEvents();
        }, 400);

        return () => clearTimeout(timer);

    }, [page, status, sort, search]);

    const approveEvent = async (id) => {

        try {

            await axios.patch(
                `http://localhost:5000/admin/eventStatus/${id}`,
                {
                    status: "APPROVED"
                }
            );
            alert('Event request has been confirmed')

            fetchEvents();

        }
        catch (err) {
            console.log(err);
        }

    };

    const cancelEvent = async (id) => {

        try {

            await axios.patch(
                `http://localhost:5000/admin/eventStatus/${id}`,
                {
                    status: "REJECTED"
                }
            );
            alert('Event request has been cancelled')
            fetchEvents();

        }
        catch (err) {
            console.log(err);
        }

    };

return (
    <div className="event-page">

        <h1 className="page-title">
            EVENT REQUESTS
        </h1>

        <p className="page-subtitle">
            Review and manage event requests submitted by organizers.
        </p>

        {/* Filter Bar */}

        <div className="filter-bar">

            <input
                type="text"
                placeholder="Search organization..."
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                }}
            />

            <select
                value={status}
                onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                }}
            >
                <option value="ALL">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="CANCELLED">Cancelled</option>
            </select>

            <select
                value={sort}
                onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                }}
            >
                <option value="NEWEST">Newest First</option>
                <option value="OLDEST">Oldest First</option>
                <option value="AZ">Organization A-Z</option>
            </select>

        </div>

        {/* Cards */}

        {
            loading ? (

                <div className="empty-state">
                    Loading Requests...
                </div>

            ) : events.length === 0 ? (

                <div className="empty-state">
                    No Requests Found
                </div>

            ) : (

                <div className="event-list">

                    {
                        events.map((event) => {

                            const isConfirmed =
                                event.status === "CONFIRMED";

                            const isCancelled =
                                event.status === "CANCELLED";

                            return (
                                <div
                                    className="event-card"
                                    key={event._id}
                                >

                                    {/* STATUS */}

                                    <div
                                        className={`status ${event.status.toLowerCase()}`}
                                    >
                                        {event.status}
                                    </div>


                                    {/* DETAILS */}

                                    <div className="details">

                                        <div>
                                            <span>Organization</span>
                                            <p>{event.organization}</p>
                                        </div>

                                        <div>
                                            <span>Email</span>
                                            <p>{event.email}</p>
                                        </div>

                                        <div>
                                            <span>Activity</span>
                                            <p>{event.activityType}</p>
                                        </div>

                                        <div>
                                            <span>Event Type</span>
                                            <p>{event.eventType}</p>
                                        </div>

                                        <div>
                                            <span>Audience</span>
                                            <p>{event.targetAudience}</p>
                                        </div>

                                        <div>
                                            <span>Date</span>
                                            <p>{event.date}</p>
                                        </div>

                                    </div>


                                    {/* BUTTONS */}

                                  <div className="button-group">

    {/* APPROVE BUTTON */}

    <button
        className={
            event.status === "APPROVED"
                ? "approve-btn approved"
                : "approve-btn"
        }
        onClick={() => approveEvent(event._id)}
        disabled={
            event.status === "APPROVED" ||
            event.status === "REJECTED"
        }
    >
        {event.status === "APPROVED"
            ? "✓ Approved"
            : "Approve"}
    </button>


    {/* CANCEL BUTTON */}

    <button
        className={
            event.status === "REJECTED"
                ? "cancel-btn cancelled"
                : "cancel-btn"
        }
        onClick={() => cancelEvent(event._id)}
        disabled={
            event.status === "APPROVED" ||
            event.status === "REJECTED"
        }
    >
        {event.status === "REJECTED"
            ? "✓ Cancelled"
            : "Cancel"}
    </button>

</div>

                                </div>
                            );
                        })
                    }

                </div>
            )
        }


        {/* Pagination */}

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

export default EventRequests;
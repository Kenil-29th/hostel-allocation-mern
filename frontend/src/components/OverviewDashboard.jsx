import React, { useState, useEffect } from 'react';
import api from '../utils/api'; // Assuming api.js is configured correctly
import Swal from 'sweetalert2';

const OverviewDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardSummary = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await api('/allocate/overview'); // Correct endpoint
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setSummary(data);
            } catch (err) {
                console.error("OverviewDashboard: Failed to fetch dashboard summary:", err);
                setError(`Failed to fetch dashboard summary: ${err.message}`);
                Swal.fire({
                    icon: 'error',
                    title: 'Dashboard Error',
                    text: `Could not load summary: ${err.message}`,
                    confirmButtonColor: '#d33'
                });
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardSummary();
    }, []);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="button-spinner"></div>
                <p>Loading dashboard summary...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="message-box error">
                <strong>Error!</strong>
                <span> {error}</span>
                <button onClick={() => window.location.reload()} className="action-button edit">Try Again</button>
            </div>
        );
    }

    if (!summary) {
        return <p className="no-data-message">No summary data available.</p>;
    }

    return (
        <>
            <h2 className="dashboard-main-title">Hostel Overview Dashboard</h2>
            <div className="dashboard-grid">
                <div className="dashboard-card rooms">
                    <span className="dashboard-card-title">Total Rooms</span>
                    <span className="dashboard-card-value">{summary.totalRooms}</span>
                </div>
                <div className="dashboard-card capacity">
                    <span className="dashboard-card-title">Total Capacity</span>
                    <span className="dashboard-card-value">{summary.totalCapacity}</span>
                </div>
                <div className="dashboard-card occupancy">
                    <span className="dashboard-card-title">Allocated Students</span>
                    <span className="dashboard-card-value">{summary.allocatedStudentsCount}</span>
                </div>
                <div className="dashboard-card available">
                    <span className="dashboard-card-title">Unallocated Students</span>
                    <span className="dashboard-card-value">{summary.unallocatedStudentsCount}</span>
                </div>
                <div className="dashboard-card allocated">
                    <span className="dashboard-card-title">Occupied Rooms</span>
                    <span className="dashboard-card-value">{summary.allocatedRooms}</span>
                </div>
                <div className="dashboard-card gender full-span-card">
                    <span className="dashboard-card-title">Gender Distribution (Allocated)</span>
                    <div className="dashboard-sub-values">
                        <div>
                            <span>Male:</span> <span className="count">{summary.malesAllocated}</span>
                        </div>
                        <div>
                            <span>Female:</span> <span className="count">{summary.femalesAllocated}</span>
                        </div>
                        <div>
                            <span>Other:</span> <span className="count">{summary.othersAllocated}</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default OverviewDashboard;

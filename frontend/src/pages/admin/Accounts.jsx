import { API_PATHS } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { MdSearch, MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { useNavigate } from "react-router";

const Accounts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState("20 June");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  const fetchuser = async () => {
    try {
      const response = await axios.get(API_PATHS.USER.ALLUSERS);
      // console.log(response.data.data);
      setUsers(response.data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchuser();
  }, []);

  // const filteredUsers = users.filter((user) => {
  //   const matchesSearch =
  //     user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     user.email.toLowerCase().includes(searchTerm.toLowerCase());
  //   const matchesStatus =
  //     statusFilter === "All" || user.status === statusFilter;
  //   return matchesSearch && matchesStatus;
  // });

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="loading loading-spinner loading-xl"></div>
      </div>
    );
  }
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Accounts</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-600">Active Users</span>
            <span className="badge badge-primary">{users.length}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">From:</span>
            <select className="select select-bordered select-sm">
              <option>20 June</option>
              <option>21 June</option>
              <option>22 June</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">To:</span>
            <select className="select select-bordered select-sm">
              <option>27 June</option>
              <option>28 June</option>
              <option>29 June</option>
            </select>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Line Chart */}
        {/* <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded">
            <svg viewBox="0 0 400 200" className="w-full h-full">
              <polyline
                fill="none"
                stroke="#0891b2"
                strokeWidth="2"
                points="20,150 60,120 100,100 140,80 180,90 220,70 260,85 300,75 340,90 380,80"
              />
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                points="20,170 60,140 100,130 140,110 180,120 220,100 260,115 300,105 340,120 380,110"
              />
            </svg>
          </div>
        </div> */}

        {/* Donut Chart */}
        {/* <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 mb-4">
              <svg
                className="w-full h-full transform -rotate-90"
                viewBox="0 0 36 36"
              >
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#0891b2"
                  strokeWidth="3"
                  strokeDasharray="75, 100"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  strokeDasharray="15, 100"
                  strokeDashoffset="-75"
                />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-cyan-600 rounded-full"></div>
                <span className="text-sm">Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Unverified</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6 text-center">
            <div>
              <div className="text-lg font-bold">200 k</div>
              <div className="text-xs text-gray-500">Total Users</div>
            </div>
            <div>
              <div className="text-lg font-bold">170 k</div>
              <div className="text-xs text-gray-500">Verified users</div>
            </div>
            <div>
              <div className="text-lg font-bold">30 k</div>
              <div className="text-xs text-gray-500">Unverified users</div>
            </div>
          </div>
        </div> */}
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <MdSearch className="text-gray-400" />
            <input
              type="text"
              placeholder="Search for users"
              className="input input-bordered input-sm w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select
              className="select select-bordered select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Verified">Verified</option>
              <option value="Unverified">Unverified</option>
            </select>
            <button className="btn btn-sm btn-outline">Recent</button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left font-medium text-gray-600">User ID</th>
                <th className="text-left font-medium text-gray-600">
                  User Name
                </th>
                <th className="text-left font-medium text-gray-600">
                  Email ID
                </th>
                <th className="text-left font-medium text-gray-600">
                  Contact no.
                </th>
                <th className="text-left font-medium text-gray-600">Status</th>
                <th className="text-center font-medium text-gray-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="text-sm text-gray-600">
                    MMD-{user._id.slice(-4).toUpperCase()}
                  </td>
                  <td className="text-sm font-medium">
                    {user.firstname + " " + user.lastname}
                  </td>
                  <td className="text-sm text-gray-600">{user.email}</td>
                  <td className="text-sm text-gray-600">{user.number}</td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        user.verified
                          ? "badge-success text-white"
                          : "badge-warning text-white"
                      }`}
                    >
                      {/* {user.verified} */}
                      {user.verified ? "Verified" : "Unverified"}
                    </span>
                  </td>
                  <td>
                    <div className="flex ">
                      <button
                        className="btn btn-ghost  text-gray-400 hover:text-blue-600"
                        onClick={() =>
                          navigate(`/admin/userdetails/${user._id}`)
                        }
                      >
                        <MdVisibility size={18} />
                      </button>
                      <button className="btn btn-ghost  text-gray-400 hover:text-green-600">
                        <MdEdit size={18} />
                      </button>
                      <button className="btn btn-ghost  text-gray-400 hover:text-red-600">
                        <MdDelete size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {/* <div className="flex justify-center py-4 border-t">
          <div className="join">
            <button className="join-item btn btn-sm">«</button>
            <button className="join-item btn btn-sm btn-active">1</button>
            <button className="join-item btn btn-sm">2</button>
            <button className="join-item btn btn-sm">3</button>
            <button className="join-item btn btn-sm">4</button>
            <button className="join-item btn btn-sm">5</button>
            <button className="join-item btn btn-sm">»</button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Accounts;

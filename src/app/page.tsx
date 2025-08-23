"use client";

import { useState, useEffect } from "react";
import { Search, CheckCircle, UserPlus, Users } from "lucide-react";

interface Member {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  lastAttendance?: string;
}

interface NewMemberData {
  name: string;
  email: string;
  phone: string;
}

type ViewType = "search" | "register";

export default function AttendanceSystem() {
  const [view, setView] = useState<ViewType>("register");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [searchResults, setSearchResults] = useState<Member[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [newMemberData, setNewMemberData] = useState<NewMemberData>({
    name: "",
    email: "",
    phone: "",
  });

  const searchMembers = async (term: string): Promise<void> => {
    if (term.length < 2) {
      setSearchResults([]);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/search-members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ searchTerm: term }),
      });

      const data = await response.json();

      if (data.ok) {
        setSearchResults(data.data.results || []);
      } else {
        console.error("Search failed:", data.error);
        setSearchResults([]);
        setMessage("❌ Search failed: " + data.error);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
      setMessage("❌ Network error during search");
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (member: Member): Promise<void> => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/mark-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: member.id,
          name: member.name,
          email: member.email,
          phone: member.phone,
        }),
      });

      const data = await response.json();

      if (data.ok) {
        setMessage(`✅ Attendance marked for ${member.name}`);
        // Update the member's last attendance in the results
        setSearchResults((prev) =>
          prev.map((m) =>
            m.id === member.id
              ? { ...m, lastAttendance: new Date().toISOString().split("T")[0] }
              : m
          )
        );

        // Clear the search after a successful attendance mark
        setTimeout(() => {
          setSearchTerm("");
          setSearchResults([]);
          setMessage("");
        }, 3000);
      } else {
        setMessage("❌ Failed to mark attendance: " + data.error);
      }
    } catch (error) {
      console.error("Mark attendance error:", error);
      setMessage("❌ Network error");
    } finally {
      setLoading(false);
    }
  };

  const registerNewMember = async (): Promise<void> => {
    if (!newMemberData.name || !newMemberData.email || !newMemberData.phone) {
      setMessage("❌ Please fill in all fields");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMemberData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ New member registered and attendance marked!");
        setNewMemberData({ name: "", email: "", phone: "" });
      } else {
        setMessage("❌ Failed to register member: " + data.error);
      }
    } catch (error) {
      setMessage("❌ Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (searchTerm) {
        searchMembers(searchTerm);
      }
    }, 300);

    return () => clearTimeout(debounce);
  }, [searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-2 md:px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <h1 className="md:text-3xl text-2xl font-bold text-gray-800">
              Church Attendance System
            </h1>
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setView("search")}
              className={`flex items-center text-sm md:text-base cursor-pointer px-2 md:px-4  py-2 rounded-md font-medium transition-colors ${
                view === "search"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <Users className="w-4 h-4 mr-2" />
              Mark Attendance
            </button>
            <button
              onClick={() => setView("register")}
              className={`flex items-center md:px-4 px-2 cursor-pointer text-sm md:text-base py-2 rounded-md font-medium transition-colors ${
                view === "register"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              New Member
            </button>
          </div>

          {message && (
            <div
              className={`p-4 rounded-lg mb-6 ${
                message.includes("✅")
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {message}
            </div>
          )}

          {view === "search" ? (
            <div>
              {/* Search Section */}
              <div className="relative mb-6">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, email, or phone number..."
                  className="block w-full text-black pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-lg"
                />
              </div>

              {/* Search Results */}
              {loading && searchTerm && (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600">Searching...</p>
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Found {searchResults.length} member
                    {searchResults.length !== 1 ? "s" : ""}
                  </h3>
                  {searchResults.map((member) => (
                    <div
                      key={member.id}
                      className="bg-gray-50 rounded-lg p-4 gap-y-4 md:gap-y-0 flex md:flex-row flex-col md:items-center justify-between hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">
                          {member.name}
                        </h4>
                        <p className="text-gray-600 text-sm">{member.email}</p>
                        <p className="text-gray-600 text-sm">{member.phone}</p>
                        <div className="flex items-center mt-2 space-x-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              member.status === "Member"
                                ? "bg-green-100 text-green-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {member.status}
                          </span>
                          {member.lastAttendance && (
                            <span className="text-xs text-gray-500">
                              Last attended:{" "}
                              {new Date(
                                member.lastAttendance
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => markAttendance(member)}
                        disabled={loading}
                        className="md:ml-4  bg-green-600 text-center hover:bg-green-700 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg flex justify-center items-center transition-colors"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark Present
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {searchTerm && searchResults.length === 0 && !loading && (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">
                    No members found matching &quot;{searchTerm}&quot;
                  </p>
                  <button
                    onClick={() => setView("register")}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Register as New Member
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* New Member Registration */}
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Register New Member
              </h3>
              <div className="space-y-4 text-black">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newMemberData.name}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        name: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newMemberData.email}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        email: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={newMemberData.phone}
                    onChange={(e) =>
                      setNewMemberData({
                        ...newMemberData,
                        phone: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <button
                  onClick={registerNewMember}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  {loading ? "Registering..." : "Register & Mark Present"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

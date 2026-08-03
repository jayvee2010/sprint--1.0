"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  MessageSquare,
  Heart,
  Plus,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Lock,
  Calendar,
  Send,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

export default function CommunitiesClient() {
  const { isAuthenticated, user } = useAuthStore();
  const [communities, setCommunities] = useState<any[]>([]);
  const [selectedComm, setSelectedComm] = useState<any | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [postType, setPostType] = useState("POST");
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [womenOnlyFilter, setWomenOnlyFilter] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch communities
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await fetch(`/api/communities?womenOnly=${womenOnlyFilter}`);
        const data = await res.json();
        if (data.success) {
          setCommunities(data.data || []);
        }
      } catch {
        toast.error("Failed to load communities");
      } finally {
        setLoading(false);
      }
    };
    fetchCommunities();
  }, [womenOnlyFilter]);

  // Fetch posts for selected community
  useEffect(() => {
    if (selectedComm) {
      const fetchPosts = async () => {
        try {
          const res = await fetch(`/api/communities/${selectedComm.id}/posts`);
          const data = await res.json();
          if (data.success) {
            setPosts(data.data || []);
          }
        } catch {
          toast.error("Failed to load posts");
        }
      };
      fetchPosts();
    }
  }, [selectedComm]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || !selectedComm) return;

    try {
      const res = await fetch(`/api/communities/${selectedComm.id}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newPostContent, type: postType }),
      });
      const data = await res.json();
      if (data.success) {
        setPosts([data.data, ...posts]);
        setNewPostContent("");
        toast.success("Post published! 🚀");
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to post");
    }
  };

  const handleLikePost = (postId: string) => {
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          return { ...p, likes: (p.likes || 0) + 1 };
        }
        return p;
      })
    );
    toast.success("Liked post! ❤️");
  };

  const handleAddComment = (postId: string) => {
    const commentText = commentInputs[postId] || "";
    if (!commentText.trim()) return;

    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [
              ...(p.comments || []),
              {
                id: `c-${Date.now()}`,
                authorName: user?.displayName || "Rahul Sharma",
                content: commentText,
              },
            ],
          };
        }
        return p;
      })
    );

    setCommentInputs({ ...commentInputs, [postId]: "" });
    toast.success("Comment added! 💬");
  };

  const filteredCommunities = communities.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <Badge variant="primary" className="mb-2">Social Hub</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight">PlaySphere Communities</h1>
            <p className="text-zinc-400 mt-1">Join sports clubs, coordinate matches, and chat with local players.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setWomenOnlyFilter(!womenOnlyFilter)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
                womenOnlyFilter
                  ? "bg-pink-950 border-pink-700 text-pink-400 shadow-lg shadow-pink-950/20"
                  : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              Women&apos;s Only Spaces
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Communities List */}
          <div className="lg:col-span-1 space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search clubs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-800 bg-zinc-900/50 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="space-y-3">
              {loading ? (
                [1, 2].map((i) => (
                  <div key={i} className="h-28 rounded-2xl bg-zinc-900 animate-pulse" />
                ))
              ) : filteredCommunities.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-zinc-800 rounded-2xl">
                  <Users className="h-8 w-8 mx-auto text-zinc-600 mb-2" />
                  <p className="text-sm text-zinc-500">No communities found</p>
                </div>
              ) : (
                filteredCommunities.map((comm) => (
                  <Card
                    key={comm.id}
                    onClick={() => setSelectedComm(comm)}
                    className={`p-4 cursor-pointer hover:border-zinc-700 transition-all ${
                      selectedComm?.id === comm.id
                        ? "border-emerald-500 bg-emerald-950/5"
                        : "border-zinc-900 bg-zinc-900/30"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-xl bg-zinc-800 overflow-hidden flex-shrink-0">
                        {comm.coverImage ? (
                          <img src={comm.coverImage} alt={comm.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600">
                            <Users className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-sm text-zinc-100 truncate">{comm.name}</h4>
                          {comm.womenOnly && <Badge variant="premium" size="sm" className="bg-pink-900/40 text-pink-400 border-pink-900">Women Only</Badge>}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{comm.description}</p>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-zinc-500">
                          <span>{comm.memberCount || 0} Members</span>
                          <span>·</span>
                          <span>{comm.sportName || "Multi-Sport"}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Community Details & Post Feed */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {selectedComm ? (
                <motion.div
                  key={selectedComm.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  {/* Community Header Card */}
                  <div className="relative h-44 rounded-3xl overflow-hidden border border-zinc-900">
                    <img src={selectedComm.coverImage} alt={selectedComm.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-black text-white">{selectedComm.name}</h2>
                        {selectedComm.womenOnly && <Badge variant="premium" className="bg-pink-900/60 text-pink-400 border-pink-700">Safe Space</Badge>}
                      </div>
                      <p className="text-sm text-zinc-300 max-w-xl line-clamp-2">{selectedComm.description}</p>
                    </div>
                  </div>

                  {/* Create Post Form */}
                  <Card className="p-4 border-zinc-900 bg-zinc-900/20">
                    <form onSubmit={handleCreatePost} className="space-y-3">
                      <textarea
                        rows={3}
                        placeholder={`Post in ${selectedComm.name}... Ask for players, invite to a match, or share tips.`}
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        className="w-full bg-transparent text-sm text-zinc-100 border-none outline-none resize-none placeholder:text-zinc-500 focus:ring-0"
                      />
                      <div className="flex justify-between items-center border-t border-zinc-900 pt-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setPostType("POST")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                              postType === "POST"
                                ? "bg-zinc-800 border-zinc-700 text-zinc-100"
                                : "border-transparent text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            Post
                          </button>
                          <button
                            type="button"
                            onClick={() => setPostType("MATCH_INVITE")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 ${
                              postType === "MATCH_INVITE"
                                ? "bg-emerald-950 border-emerald-700 text-emerald-400"
                                : "border-transparent text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            <Calendar className="h-3.5 w-3.5" />
                            Match Invite
                          </button>
                        </div>
                        <Button type="submit" size="sm" className="gap-2">
                          Send
                          <Send className="h-3 w-3" />
                        </Button>
                      </div>
                    </form>
                  </Card>

                  {/* Posts Feed */}
                  <div className="space-y-4">
                    {posts.length === 0 ? (
                      <div className="text-center py-12 border border-dashed border-zinc-900 rounded-2xl">
                        <MessageSquare className="h-8 w-8 mx-auto text-zinc-700 mb-2" />
                        <h4 className="text-sm font-semibold text-zinc-400">No posts yet</h4>
                        <p className="text-xs text-zinc-500 mt-1">Be the first to post in this community!</p>
                      </div>
                    ) : (
                      posts.map((post) => (
                        <Card key={post.id} className="p-5 border-zinc-900 bg-zinc-900/10 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white text-xs font-black">
                                {post.authorName?.[0] || "U"}
                              </div>
                              <div>
                                <h5 className="text-sm font-bold text-zinc-200">{post.authorName || "Rahul Sharma"}</h5>
                                <span className="text-[10px] text-zinc-500">{new Date(post.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                            {post.type === "MATCH_INVITE" && (
                              <Badge variant="primary" className="bg-emerald-950 text-emerald-400 border-emerald-700">🔥 Match Invite</Badge>
                            )}
                          </div>

                          <p className="text-sm text-zinc-300 leading-relaxed">{post.content}</p>

                          {/* Post Stats/Actions */}
                          <div className="flex gap-4 border-t border-zinc-900 pt-3 text-xs text-zinc-500">
                            <button
                              onClick={() => handleLikePost(post.id)}
                              className="flex items-center gap-1.5 hover:text-rose-500 transition-colors"
                            >
                              <Heart className="h-4 w-4" />
                              <span>{post.likes || 0} Likes</span>
                            </button>
                            <span className="flex items-center gap-1.5">
                              <MessageSquare className="h-4 w-4" />
                              <span>{post.comments?.length || 0} Comments</span>
                            </span>
                          </div>

                          {/* Comments list */}
                          {post.comments && post.comments.length > 0 && (
                            <div className="bg-zinc-900/30 rounded-xl p-3 space-y-3">
                              {post.comments.map((comment: any) => (
                                <div key={comment.id} className="text-xs space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-zinc-300">{comment.authorName}</span>
                                    <span className="text-[9px] text-zinc-600">Reply</span>
                                  </div>
                                  <p className="text-zinc-400 pl-1">{comment.content}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Comment Form */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              value={commentInputs[post.id] || ""}
                              onChange={(e) =>
                                setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                              }
                              className="flex-1 h-8 px-3 rounded-lg border border-zinc-800 bg-zinc-900/30 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
                            />
                            <button
                              onClick={() => handleAddComment(post.id)}
                              className="h-8 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold transition-colors"
                            >
                              Comment
                            </button>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="h-96 border border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-center p-6 bg-zinc-900/5">
                  <Users className="h-12 w-12 text-zinc-700 mb-3" />
                  <h3 className="text-lg font-bold text-zinc-400">Welcome to Communities</h3>
                  <p className="text-sm text-zinc-500 mt-1 max-w-sm">
                    Select a community from the left side panel to browse discussions, match invitations, and team events.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

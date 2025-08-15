import { useState, useEffect, useRef, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MoreVertical, Filter, X } from "lucide-react";
import { toast } from "sonner";

// API service for fetching cards
const fetchCards = async (page = 0, limit = 20, searchTerm = "") => {
  console.log("search term", searchTerm);
  try {
    const response = await fetch(
      `https://cardhub.coopbankoromiasc.com/api/v1/cards/search?page=${page}&limit=${limit}&includeDeleted=true&searchTerm=${encodeURIComponent(
        searchTerm
      )}`
    );

    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    const data = await response.json();
    return {
      cards: data.content,
      totalCount: data.totalElements,
      hasMore: data.pageNumber * data.pageSize < data.totalElements,
    };
  } catch (error) {
    console.error("Failed to fetch cards:", error);
    return {
      cards: [],
      totalCount: 0,
      hasMore: false,
    };
  }
};

const deleteCard = async (cardId: string) => {
  try {
    const response = await fetch(
      `https://cardhub.coopbankoromiasc.com/api/v1/cards/remove/${cardId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error("Failed to delete card:", error);
    return false;
  }
};

export function CardTable() {
  const [cards, setCards] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<string | null>(null);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastCardElementRef = useCallback(
    (node: HTMLTableRowElement) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setCards([]);
    setPage(0);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchCards(page, 20, debouncedSearchTerm);

        if (page === 0) {
          setCards(result.cards);
        } else {
          setCards((prev) => [...prev, ...result.cards]);
        }

        setTotalCount(result.totalCount);
        setHasMore(result.hasMore);
      } catch (error) {
        toast.error("Failed to fetch cards. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [page, debouncedSearchTerm]);

  // Apply client-side filters (type and status)
  const filteredCards = cards.filter((card) => {
    if (typeFilter && typeFilter !== "all" && card.type !== typeFilter) {
      return false;
    }
    if (
      statusFilter &&
      statusFilter !== "all" &&
      card.status !== statusFilter
    ) {
      return false;
    }
    return true;
  });

  const handleDeleteCard = (cardId: string) => {
    setCardToDelete(cardId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (cardToDelete) {
      setLoading(true);
      const success = await deleteCard(cardToDelete);
      setLoading(false);

      if (success) {
        setCards(cards.filter((card) => card.id !== cardToDelete));
        setDeleteDialogOpen(false);
        setCardToDelete(null);
        setSearchTerm("");
        toast.success("Card has been deleted successfully.");
      } else {
        toast.error("Failed to delete card. Please try again.");
        setDeleteDialogOpen(false);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-500";
      case "EXPIRED":
        return "bg-gray-500";
      case "SUSPENDED":
        return "bg-red-500";
      case "PENDING":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  //   const getCardTypeIcon = (type: string) => {
  //     switch (type) {
  //       case "Visa":
  //         return "💳 Visa"
  //       case "Mastercard":
  //         return "💳 MC"
  //       case "American Express":
  //         return "💳 Amex"
  //       case "Discover":
  //         return "💳 Disc"
  //       default:
  //         return "💳"
  //     }
  //   }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setTypeFilter("");
    setStatusFilter("");
  };

  return (
    <>
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search cards..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersVisible(!filtersVisible)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>
      </div>

      {filtersVisible && (
        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-1 block">
                  Card Type
                </label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="Visa">Visa</SelectItem>
                    <SelectItem value="Mastercard">Mastercard</SelectItem>
                    <SelectItem value="American Express">
                      American Express
                    </SelectItem>
                    <SelectItem value="Discover">Discover</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-1 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Expired">Expired</SelectItem>
                    <SelectItem value="Suspended">Suspended</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <X className="h-4 w-4 mr-2" />
                Clear filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center mb-2">
        <p className="text-sm text-muted-foreground">
          {loading && page === 1
            ? "Loading..."
            : `Showing ${filteredCards.length} of ${totalCount} cards`}
        </p>
      </div>

      <div className="rounded-md border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Card Number</TableHead>
                <TableHead>Cardholder</TableHead>
                <TableHead>Account No</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCards.length > 0 ? (
                filteredCards.map((card, index) => (
                  <TableRow
                    key={card.cardId}
                    ref={
                      index === filteredCards.length - 1
                        ? lastCardElementRef
                        : undefined
                    }
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="font-medium">{card.pan}</TableCell>
                    <TableCell>{card.name}</TableCell>
                    <TableCell>{card.accountNumber}</TableCell>
                    {/* <TableCell>
                      <Badge variant="outline">{getCardTypeIcon(card.type)}</Badge>
                    </TableCell> */}
                    <TableCell>{card.expireDate}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div
                          className={`h-2 w-2 rounded-full mr-2 ${getStatusColor(
                            card.cardStatus
                          )}`}
                        ></div>
                        {card.status}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(card.updatedAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleDeleteCard(card.cardId)}
                          >
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    {loading && page === 1 ? (
                      <div className="flex justify-center">
                        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                      </div>
                    ) : (
                      "No results found."
                    )}
                  </TableCell>
                </TableRow>
              )}
              {loading && page > 1 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this card? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

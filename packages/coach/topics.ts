export const topics:Record<string,[string,string,string,string,string]>={
'Binary search':['What invariant makes discarding half a search interval safe?','The search predicate is monotonic','All values are positive','The length is even','A monotonic predicate changes truth value at most once. The comparison tells us which half can still contain the boundary.'],
'Hash map':['What happens when distinct keys have the same hash?','The map must resolve a collision','Both keys must be equal','The map becomes sorted','Hashing selects a bucket or probe sequence. Equality distinguishes actual keys.'],
Stack:['Which item does a stack remove first?','Most recently added','Least recently added','Smallest value','Last in, first out lets a closing bracket match the most recent unmatched opening bracket.'],
Set:['How many distinct keys remain after inserting 2, 3, 2 into an empty set?','2','3','1','A set stores each distinct key once.'],
Sorting:['What does a stable sort preserve?','Relative order of equal keys','All original indices','The original first value','Items with equal sort keys retain their input order.'],
'Two pointers':['How many swaps reverse five elements in place by exchanging opposite ends?','2','3','5','Swap the two outer pairs. The center already occupies its final position.'],
'Dynamic programming':['When can memoization avoid repeated work?','Identical subproblems recur','Each state is visited once','Every input is sorted','Cache results using all inputs that determine a state and reuse them when that state returns.'],
Iteration:['If a loop visits n elements once and does constant work each time, what is its tight time bound?','Θ(n)','Θ(1)','Θ(n²)','The total is n multiplied by constant work per visit.'],
Indexing:['What is the last valid zero-based index of a nonempty array of length n?','n − 1','n','n + 1','Indexing starts at zero. Reading index n goes past the end.'],
Queue:['After enqueueing 4 then 9 into an empty FIFO queue, what is removed first?','4','9','Both','A queue removes the oldest item first.'],
'Prefix sums':['For exclusive prefix sums P, what gives the sum on [l,r)?','P[r] − P[l]','P[r] + P[l]','P[l] − P[r]','Subtracting the earlier prefix cancels everything before l.'],
'Sliding window':['When a fixed sum window advances one place, how can its sum be updated?','Subtract outgoing and add incoming','Add both endpoints','Only subtract outgoing','All overlapping elements stay in the sum.']}

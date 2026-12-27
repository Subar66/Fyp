# Ranking rules (Task P3)

**Status:** draft for supervisor review. The ranking engine (RP4) and its tests (TS1) follow this file.

The rules are fixed and deterministic: the same match, with the same points before it, always gives the
same result. Every change can be explained to the player in one sentence.

## 1. Which matches count

A match gives points only when all of these are true:

1. The category is active and has the right number of players (1 or 2 per team), all different people.
2. Every player fits the category's gender rule (men's, women's or mixed doubles).
3. The player who submits the match played in it.
4. The score is valid (section 2).
5. Every opponent has confirmed the score: one in singles, both in doubles (section 6).
6. The match is not disputed, voided or waiting for a repeat-match review (sections 6 and 7).

One match is **one game**. A best-of-three is entered as separate games.

## 2. Valid scores

- There must be a winner. A tie is rejected.
- The winner must lead by at least 2.
- The winning score must be 11, 15 or 21. Any other score above 11 is allowed only if the lead is
  exactly 2 (for example 12-10 or 16-14).

Valid: 11-9, 11-0, 13-11, 15-6, 21-19. Rejected: 10-10, 11-10, 9-7, 13-5.

## 3. Starting points

Every player starts each category with **0 points**. Categories are separate: a singles match never
changes a doubles ranking.

## 4. Points for a match

First find the **gap**, using the points held just before the match is applied:

> gap = winning team's average points - losing team's average points

In singles, the average is simply the player's own points.

| Situation                                          | Winner  | Loser   |
| -------------------------------------------------- | ------- | ------- |
| **Expected win:** winner was ahead by 100 or more  | **+10** | **-5**  |
| **Even match:** fewer than 100 points between them | **+20** | **-10** |
| **Upset win:** winner was behind by 100 or more    | **+30** | **-15** |

Then:

- **Margin bonus:** the winner gets **+5** more if they won by 7 or more (for example 11-4). The loser
  does not lose any extra points.
- **Floor:** points never go below 0. If a player has 5 points and should lose 10, they lose 5.

## 5. Doubles

- The gap uses the average of the two partners.
- Both partners get the **same full change**. Points are not split.
- The floor is applied to each player separately.

## 6. Confirmation and disputes

| Step                                            | Match status        | Points       |
| ----------------------------------------------- | ------------------- | ------------ |
| A player submits the score                      | `pending`           | none         |
| No opponent has answered                        | stays `pending`     | none         |
| Doubles: only one opponent has confirmed        | stays `pending`     | none         |
| Every opponent has confirmed                    | `confirmed`         | applied once |
| Any opponent disputes it before it is confirmed | `disputed` (frozen) | none         |
| Admin accepts or corrects the disputed score    | `confirmed`         | applied once |
| Admin cancels the match                         | `voided`            | none         |

- The submitter and their partner cannot confirm their own result.
- In doubles, **both** opponents must confirm. If one confirms and the other disputes, the match is
  disputed. Each answer is saved in `match_players.confirmed_at`.

## 7. Repeated matches

Players could agree to play or invent many matches to collect points. So:

- When the last opponent confirms a match, count the matches already confirmed in the **last 7 days**
  with exactly the same players in the same category. In doubles, swapping partners among the same four
  people still counts as the same players.
- If there are already **3**, this match is flagged. It stays `pending` with `is_flagged = true` and a
  `flag_reason`, and gives no points until an administrator approves or voids it.

Three are allowed so that a normal best-of-three is not flagged.

## 8. Leaderboard order

1. More points.
2. If equal, fewer matches played.
3. If still equal, the older account (lower user id), so the order never changes at random.

Only players with at least one confirmed match in the category are listed.

## 9. Worked examples

"W" is the winner and "L" is the loser. In doubles, partners are written as `A / B`.

| #   | Score | W before  | L before  | Gap  | Type     | W change | L change | W after   | L after   |
| --- | ----- | --------- | --------- | ---- | -------- | -------- | -------- | --------- | --------- |
| 1   | 11-8  | 0         | 0         | 0    | Even     | +20      | 0        | 20        | 0         |
| 2   | 11-6  | 120       | 150       | -30  | Even     | +20      | -10      | 140       | 140       |
| 3   | 11-9  | 300       | 150       | 150  | Expected | +10      | -5       | 310       | 145       |
| 4   | 11-7  | 100       | 250       | -150 | Upset    | +30      | -15      | 130       | 235       |
| 5   | 11-3  | 100       | 250       | -150 | Upset    | +35      | -15      | 135       | 235       |
| 6   | 11-9  | 200       | 100       | 100  | Expected | +10      | -5       | 210       | 95        |
| 7   | 11-9  | 40        | 5         | 35   | Even     | +20      | -5       | 60        | 0         |
| 8   | 11-8  | 200 / 100 | 300 / 240 | -120 | Upset    | +30      | -15      | 230 / 130 | 285 / 225 |
| 9   | 15-8  | 90 / 50   | 4 / 80    | 28   | Even     | +25      | -4 / -10 | 115 / 75  | 0 / 70    |

- **1 and 7:** the floor stops the loser going below 0.
- **5:** the same match as 4, but won by 8, so the margin bonus applies.
- **6:** exactly 100 ahead counts as an expected win.
- **8:** averages are 150 and 270, so the lower-ranked team wins an upset.
- **9:** the margin is exactly 7, so the bonus applies, and the floor affects only one partner.

Matches that give no points:

| Case                                                       | Result                               |
| ---------------------------------------------------------- | ------------------------------------ |
| Score entered as 10-10                                     | Rejected, not saved                  |
| Submitted, but no opponent has answered                    | `pending`, no points                 |
| Doubles, and only one opponent has confirmed               | `pending`, no points                 |
| Opponent disputes the score                                | `disputed`, frozen for the admin     |
| 4th match between the same players in a category in 7 days | Flagged, `pending`, admin reviews it |

## 10. Why these rules

- **Only confirmed results count, and opponent strength matters.** The proposal's review of DUPR and USA
  Pickleball (section 2.B) identifies both ideas. The values above are RallyRank's own, not a copy of
  either formula.
- **Three fixed cases instead of Elo or Glicko.** The proposal leaves Elo/Glicko-style ratings to future
  scope. A player can check this table by hand.
- **Small penalty for losing.** Without one, the ranking would only reward playing more. With a large
  one, beginners would avoid recording losses.

Known limitations, to discuss in the final report:

- A win usually adds more than a loss removes, so active players rise over time.
- Old results do not lose value. Recency is future scope.
- The values (10/20/30, 100, 7 and 3) are design choices and have not been tuned on real match data.

## 11. To agree with the supervisor

1. Are the point values and the 100-point gap reasonable for the prototype?
2. Is "more than 3 matches in 7 days" a fair limit before an admin review?

Agreed: in doubles, both opponents must confirm.

## 12. Notes for the ranking engine (RP4)

- Keep the calculation in one pure function: scores and points in, changes out. No database, date or
  random value inside it.
- Work out every change from the points held **before** the match, then save them all in one transaction.
- Apply a match once only. Lock the match row and check its status before applying points.
- Store the **actual** change in `ranking_events.points_change` (example 7 stores -5, not -10), so the
  history always adds up to the current points.
- For doubles, compare team **totals** with 200 instead of averages with 100. This avoids decimals.
- Keep the values in one constants file so they can be changed in one place.

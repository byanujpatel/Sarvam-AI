from dataclasses import dataclass, field


@dataclass
class TutorSession:
    """In-memory state for a single VANI tutoring session."""

    # Student's assessed level: "beginner" or "intermediate"
    student_level: str = "beginner"

    # English words/phrases successfully taught this session
    words_taught: list[str] = field(default_factory=list)

    # Flashcards generated this session (each is {"front": str, "back": str})
    flashcards_generated: list[dict] = field(default_factory=list)

    # Number of completed turns (student utterance + tutor response = 1 turn)
    turn_count: int = 0

    # Fraction of tutor speech that should be English (0.0 = all Hindi, 1.0 = all English)
    # Starts at 20%, increases by ~5% every 3 turns up to a max of 70%
    english_ratio: float = 0.2

    def advance_turn(self) -> None:
        """Called after each completed turn to update session state."""
        self.turn_count += 1
        # Gradually increase English ratio every 3 turns, cap at 0.7
        if self.turn_count % 3 == 0:
            self.english_ratio = min(0.7, self.english_ratio + 0.05)

window.COACH_DATA = {
 "updated": "2026-12-30 16:01",
 "athlete": {
  "name": "Alex"
 },
 "coach_name": "Coach Puckie",
 "place": {
  "lat": 46.95,
  "lon": 7.45,
  "tz": "Europe/Zurich"
 },
 "moves_host": "../moves-data",
 "routes": true,
 "goal": {
  "name": "Ironman Thun",
  "date": "2027-07-04"
 },
 "races": [
  {
   "priority": "A",
   "name": "Ironman Thun",
   "date": "2027-07-04"
  }
 ],
 "block": {
  "name": "Build 2",
  "note": "Targets use FTP 220 W, LTHR 170, easy-run HR ≤146."
 },
 "thresholds": {
  "ftp": 220,
  "lthr": 170,
  "threshold_pace": "4:55"
 },
 "zones": {
  "bike": "Z1 <121 W · Z2 143–158 W · SS 194–202 W · FTP 220 W",
  "run": "Easy HR 134–146 · Threshold HR 170 (~4:55/km)",
  "swim": "CSS 1:52 per 100 m"
 },
 "nutrition_plan": {
  "goal": "Maintain / performance",
  "bodyweight_kg": 72
 },
 "links": [
  {
   "label": "PB leaderboard",
   "href": "leaderboard.html",
   "icon": "🏆"
  },
  {
   "label": "Weekly reports",
   "href": "reports.html",
   "icon": "📋"
  }
 ],
 "days": [
  {
   "date": "2026-11-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-11-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-11-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 35,
     "load": 33,
     "distance": "~6 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "14 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-11-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-11-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 175,
     "load": 130,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "155 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2810,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 90,
     "load": 90,
     "distance": "~15 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "75 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2860,
    "carbs_g": 420,
    "carb_g_per_kg": 5.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 35,
     "load": 33,
     "distance": "~6 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "14 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2560,
    "carbs_g": 350,
    "carb_g_per_kg": 4.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-11-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-11-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-11-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 180,
     "load": 133,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "160 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2830,
    "carbs_g": 420,
    "carb_g_per_kg": 5.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 95,
     "load": 95,
     "distance": "~15 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "80 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2920,
    "carbs_g": 440,
    "carb_g_per_kg": 6.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-11-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 35,
     "load": 33,
     "distance": "~6 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "14 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-12-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-12-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 185,
     "load": 137,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "165 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2860,
    "carbs_g": 420,
    "carb_g_per_kg": 5.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 95,
     "load": 95,
     "distance": "~15 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "80 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2920,
    "carbs_g": 440,
    "carb_g_per_kg": 6.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-12-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-12-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2560,
    "carbs_g": 350,
    "carb_g_per_kg": 4.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-12-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-12-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 190,
     "load": 141,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "170 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2890,
    "carbs_g": 430,
    "carb_g_per_kg": 6.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 100,
     "load": 100,
     "distance": "~16 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "85 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2980,
    "carbs_g": 450,
    "carb_g_per_kg": 6.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2620,
    "carbs_g": 360,
    "carb_g_per_kg": 5.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-12-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-12-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 195,
     "load": 144,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "175 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2920,
    "carbs_g": 440,
    "carb_g_per_kg": 6.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 100,
     "load": 100,
     "distance": "~16 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "85 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2980,
    "carbs_g": 450,
    "carb_g_per_kg": 6.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2026-12-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2026-12-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2560,
    "carbs_g": 350,
    "carb_g_per_kg": 4.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2026-12-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2026-12-31",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 200,
     "load": 148,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "180 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2950,
    "carbs_g": 450,
    "carb_g_per_kg": 6.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 105,
     "load": 105,
     "distance": "~17 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "90 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3040,
    "carbs_g": 470,
    "carb_g_per_kg": 6.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-01-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-01-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2560,
    "carbs_g": 350,
    "carb_g_per_kg": 4.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-01-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-01-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 210,
     "load": 155,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "190 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3010,
    "carbs_g": 460,
    "carb_g_per_kg": 6.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 110,
     "load": 110,
     "distance": "~18 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "95 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3100,
    "carbs_g": 480,
    "carb_g_per_kg": 6.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2620,
    "carbs_g": 360,
    "carb_g_per_kg": 5.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-01-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-01-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 210,
     "load": 155,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "190 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3010,
    "carbs_g": 460,
    "carb_g_per_kg": 6.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 110,
     "load": 110,
     "distance": "~18 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "95 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3100,
    "carbs_g": 480,
    "carb_g_per_kg": 6.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "19 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2560,
    "carbs_g": 350,
    "carb_g_per_kg": 4.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-01-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-01-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-01-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 215,
     "load": 159,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "195 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3040,
    "carbs_g": 470,
    "carb_g_per_kg": 6.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-01-31",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 115,
     "load": 115,
     "distance": "~19 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "100 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3160,
    "carbs_g": 500,
    "carb_g_per_kg": 6.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-02-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-02-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 45,
     "load": 43,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "24 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2620,
    "carbs_g": 360,
    "carb_g_per_kg": 5.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-02-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-02-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 225,
     "load": 166,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "205 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3090,
    "carbs_g": 480,
    "carb_g_per_kg": 6.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 115,
     "load": 115,
     "distance": "~19 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "100 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3160,
    "carbs_g": 500,
    "carb_g_per_kg": 6.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 45,
     "load": 43,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "24 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2680,
    "carbs_g": 380,
    "carb_g_per_kg": 5.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-02-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-02-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 230,
     "load": 170,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "210 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3120,
    "carbs_g": 490,
    "carb_g_per_kg": 6.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 120,
     "load": 120,
     "distance": "~19 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "105 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3220,
    "carbs_g": 510,
    "carb_g_per_kg": 7.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 45,
     "load": 43,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "24 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2620,
    "carbs_g": 360,
    "carb_g_per_kg": 5.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-02-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-02-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-02-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 230,
     "load": 170,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "210 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3120,
    "carbs_g": 490,
    "carb_g_per_kg": 6.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-02-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 120,
     "load": 120,
     "distance": "~19 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "105 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3220,
    "carbs_g": 510,
    "carb_g_per_kg": 7.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-03-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-03-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 45,
     "load": 43,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "24 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2620,
    "carbs_g": 360,
    "carb_g_per_kg": 5.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-03-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-03-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 240,
     "load": 178,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "220 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3190,
    "carbs_g": 500,
    "carb_g_per_kg": 7.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 125,
     "load": 125,
     "distance": "~20 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "110 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3280,
    "carbs_g": 530,
    "carb_g_per_kg": 7.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 50,
     "load": 48,
     "distance": "~8 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "29 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-03-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-03-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 245,
     "load": 181,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "225 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3210,
    "carbs_g": 510,
    "carb_g_per_kg": 7.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 125,
     "load": 125,
     "distance": "~20 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "110 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3280,
    "carbs_g": 530,
    "carb_g_per_kg": 7.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 50,
     "load": 48,
     "distance": "~8 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "29 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2680,
    "carbs_g": 380,
    "carb_g_per_kg": 5.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-03-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-03-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 250,
     "load": 185,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "230 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3240,
    "carbs_g": 520,
    "carb_g_per_kg": 7.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 130,
     "load": 130,
     "distance": "~21 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "115 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3340,
    "carbs_g": 540,
    "carb_g_per_kg": 7.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-03-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-03-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-03-31",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-04-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 50,
     "load": 48,
     "distance": "~8 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "29 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2680,
    "carbs_g": 380,
    "carb_g_per_kg": 5.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-04-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-04-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 255,
     "load": 189,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "235 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3270,
    "carbs_g": 530,
    "carb_g_per_kg": 7.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 135,
     "load": 135,
     "distance": "~22 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "120 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3400,
    "carbs_g": 560,
    "carb_g_per_kg": 7.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 50,
     "load": 48,
     "distance": "~8 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "29 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-04-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-04-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 260,
     "load": 192,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "240 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3300,
    "carbs_g": 530,
    "carb_g_per_kg": 7.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 135,
     "load": 135,
     "distance": "~22 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "120 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3400,
    "carbs_g": 560,
    "carb_g_per_kg": 7.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 50,
     "load": 48,
     "distance": "~8 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "29 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2680,
    "carbs_g": 380,
    "carb_g_per_kg": 5.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-04-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-04-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 265,
     "load": 196,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "245 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3330,
    "carbs_g": 540,
    "carb_g_per_kg": 7.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 140,
     "load": 140,
     "distance": "~23 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "125 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3460,
    "carbs_g": 570,
    "carb_g_per_kg": 8.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-04-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-04-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-04-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-04-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-01",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-02",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-03",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-04",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 55,
     "load": 52,
     "distance": "~9 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "34 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-05-05",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-05-06",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-07",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-08",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 270,
     "load": 200,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "250 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3360,
    "carbs_g": 550,
    "carb_g_per_kg": 7.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-09",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 140,
     "load": 140,
     "distance": "~23 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "125 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3460,
    "carbs_g": 570,
    "carb_g_per_kg": 8.0,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-10",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-11",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 55,
     "load": 52,
     "distance": "~9 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "34 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-05-12",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 3×12′ sweet spot",
     "duration_min": 73,
     "load": 74,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2360,
    "carbs_g": 300,
    "carb_g_per_kg": 4.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-05-13",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2280,
    "carbs_g": 280,
    "carb_g_per_kg": 3.9,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-14",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-15",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 275,
     "load": 204,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "255 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3390,
    "carbs_g": 560,
    "carb_g_per_kg": 7.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-16",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 145,
     "load": 145,
     "distance": "~23 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "130 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3520,
    "carbs_g": 590,
    "carb_g_per_kg": 8.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-17",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-18",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 55,
     "load": 52,
     "distance": "~9 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "34 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-05-19",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — FTP test",
     "duration_min": 60,
     "load": 78,
     "time_hint": "Indoor",
     "purpose": "New training zones",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "20 min",
       "target": "Build 110–165 W (50–75% FTP)",
       "zone": "z2"
      },
      {
       "name": "20 MIN ALL OUT",
       "dur": "20 min",
       "target": "As hard as you can hold evenly",
       "zone": "test"
      },
      {
       "name": "Cool-down",
       "dur": "20 min",
       "target": "88–121 W (40–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2400,
    "carbs_g": 310,
    "carb_g_per_kg": 4.3,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-20",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2340,
    "carbs_g": 290,
    "carb_g_per_kg": 4.1,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-21",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — 3×8′ threshold",
     "duration_min": 55,
     "load": 66,
     "distance": "~10 km",
     "purpose": "Raise your threshold",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Easy · HR <146",
       "zone": "z2"
      },
      {
       "repeat": 3,
       "steps": [
        {
         "name": "Threshold",
         "dur": "8 min",
         "target": "HR 162–170 · about 4:55/km",
         "zone": "z4"
        },
        {
         "name": "Jog",
         "dur": "2 min",
         "target": "Easy",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "Easy jog",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2440,
    "carbs_g": 320,
    "carb_g_per_kg": 4.4,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-22",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 280,
     "load": 207,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "260 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3420,
    "carbs_g": 560,
    "carb_g_per_kg": 7.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-23",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 145,
     "load": 145,
     "distance": "~23 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "130 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 3520,
    "carbs_g": 590,
    "carb_g_per_kg": 8.2,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Heavy",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-24",
   "sessions": [
    {
     "status": "planned",
     "sport": "strength",
     "title": "Strength — legs and core",
     "duration_min": 50,
     "load": 28,
     "purpose": "Strong legs that stay healthy",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "8 min",
       "target": "Easy bike, hip openers",
       "zone": "z1"
      },
      {
       "name": "Back squat",
       "dur": "3×6",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-squat",
        "dumbbell-goblet-squat"
       ]
      },
      {
       "name": "Romanian deadlift",
       "dur": "3×8",
       "target": "RPE 7 · 2 min rest",
       "zone": "strength",
       "moves": [
        "barbell-romanian-deadlift"
       ]
      },
      {
       "name": "Standing calf raise",
       "dur": "3×12",
       "target": "3 s lowering",
       "zone": "strength",
       "moves": [
        "standing-calf-raise-machine",
        "dumbbell-single-leg-calf-raise"
       ]
      },
      {
       "name": "Side plank",
       "dur": "3×30 s / side",
       "target": "Controlled",
       "zone": "strength",
       "moves": [
        "elbow-side-plank"
       ]
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-25",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — 10×100 m at threshold",
     "duration_min": 55,
     "load": 41,
     "distance": "2400 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 10,
       "steps": [
        {
         "name": "Threshold",
         "dur": "100 m",
         "target": "1:52 per 100 m",
         "zone": "z4"
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Pull",
       "dur": "600 m",
       "target": "Pull buoy, long strokes",
       "zone": "z2",
       "drills": [
        "pull_buoy"
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    },
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy + strides",
     "duration_min": 30,
     "load": 28,
     "distance": "~5 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "9 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "repeat": 4,
       "steps": [
        {
         "name": "Stride",
         "dur": "20 s",
         "target": "Fast but relaxed",
         "zone": "z5"
        },
        {
         "name": "Walk or jog",
         "dur": "70 s",
         "target": "Full recovery",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2500,
    "carbs_g": 330,
    "carb_g_per_kg": 4.6,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate"
   }
  },
  {
   "date": "2027-05-26",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — 2×12′ sweet spot",
     "duration_min": 57,
     "load": 58,
     "time_hint": "Evening · indoor",
     "purpose": "More power for the same effort",
     "fueling": "40 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "15 min",
       "target": "Build 110–154 W (50–70% FTP)",
       "zone": "z2"
      },
      {
       "repeat": 2,
       "steps": [
        {
         "name": "Sweet spot",
         "dur": "12 min",
         "target": "194–202 W (88–92% FTP) · 85–95 rpm",
         "zone": "ss"
        },
        {
         "name": "Easy",
         "dur": "4 min",
         "target": "110–121 W (50–55% FTP)",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2240,
    "carbs_g": 270,
    "carb_g_per_kg": 3.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy",
    "in_session": "Bike: 40 g carbs per hour"
   }
  },
  {
   "date": "2027-05-27",
   "sessions": [
    {
     "status": "planned",
     "sport": "swim",
     "title": "Swim — technique",
     "duration_min": 45,
     "load": 34,
     "distance": "2000 m",
     "time_hint": "Morning · 25 m pool",
     "purpose": "Technique first, then rhythm",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "300 m",
       "target": "Easy free",
       "zone": "z1"
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Drill",
         "dur": "50 m",
         "target": "Catch-up / fingertip drag",
         "zone": "drill",
         "drills": [
          "catch_up",
          "fingertip_drag"
         ]
        },
        {
         "name": "Rest",
         "dur": "15 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "repeat": 6,
       "steps": [
        {
         "name": "Steady",
         "dur": "200 m",
         "target": "1:58–2:04 per 100 m",
         "zone": "z2"
        },
        {
         "name": "Rest",
         "dur": "20 s",
         "target": "",
         "zone": "rec"
        }
       ]
      },
      {
       "name": "Cool-down",
       "dur": "200 m",
       "target": "Easy, mix strokes",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2180,
    "carbs_g": 250,
    "carb_g_per_kg": 3.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-28",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — easy",
     "duration_min": 40,
     "load": 38,
     "distance": "~7 km",
     "purpose": "Aerobic base",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog · HR <134",
       "zone": "z1"
      },
      {
       "name": "Easy",
       "dur": "25 min",
       "target": "HR 134–146 · you can still talk",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Easy jog or walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2260,
    "carbs_g": 270,
    "carb_g_per_kg": 3.8,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Easy"
   }
  },
  {
   "date": "2027-05-29",
   "sessions": [
    {
     "status": "planned",
     "sport": "bike",
     "title": "Bike — long ride",
     "duration_min": 165,
     "load": 122,
     "purpose": "Aerobic volume that costs little",
     "fueling": "60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "110–143 W (50–65% FTP)",
       "zone": "z1"
      },
      {
       "name": "Endurance",
       "dur": "145 min",
       "target": "143–158 W (65–72% FTP)",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "10 min",
       "target": "99–121 W (45–55% FTP)",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2740,
    "carbs_g": 390,
    "carb_g_per_kg": 5.5,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Bike: 60 g carbs per hour"
   }
  },
  {
   "date": "2027-05-30",
   "sessions": [
    {
     "status": "planned",
     "sport": "run",
     "title": "Run — long and easy",
     "duration_min": 85,
     "load": 85,
     "distance": "~14 km",
     "purpose": "Endurance and stronger legs",
     "fueling": "40–60 g carbs per hour",
     "steps": [
      {
       "name": "Warm-up",
       "dur": "10 min",
       "target": "Very easy jog",
       "zone": "z1"
      },
      {
       "name": "Long and easy",
       "dur": "70 min",
       "target": "HR 134–146, never higher on the hills",
       "zone": "z2"
      },
      {
       "name": "Cool-down",
       "dur": "5 min",
       "target": "Walk",
       "zone": "z1"
      }
     ]
    }
   ],
   "nutrition": {
    "kcal": 2800,
    "carbs_g": 410,
    "carb_g_per_kg": 5.7,
    "protein_g": 130,
    "fat_g": 72,
    "day_type": "Moderate",
    "in_session": "Run: 40–60 g carbs per hour"
   }
  }
 ],
 "drills": {
  "catch_up": {
   "name": "Catch-up",
   "how": "Normal freestyle, but one arm stays stretched out in front until the other hand comes over and touches it. Only then does that arm start its stroke.",
   "focus": "A long stroke, reaching fully forward, timing.",
   "tip": "Keep the waiting hand at shoulder width — not in the middle of your head."
  },
  "fingertip_drag": {
   "name": "Fingertip drag",
   "how": "As your arm comes back over the water to the front, lightly drag your fingertips along the surface from hip to entry, elbow high and relaxed.",
   "focus": "High-elbow, relaxed arm recovery. Easy on the shoulders.",
   "tip": "Rotate your body so the elbow can stay high — don't swing the arm wide."
  },
  "pull_buoy": {
   "name": "Pull buoy",
   "how": "Squeeze a pull buoy between your thighs and swim with arms only — no kick.",
   "focus": "Upper-body strength and stroke length with your legs held up.",
   "tip": "No paddles for now (shoulder). Keep your core tight so the hips don't sway."
  }
 },
 "decisions": [
  {
   "date": "2027-05-10",
   "decision": "Three sweet-spot blocks instead of two",
   "trigger": "The last two sessions felt controlled and recovery was good",
   "expected": "A higher FTP at the next test"
  },
  {
   "date": "2027-04-26",
   "decision": "New swim pace: 1:52 per 100 m",
   "trigger": "Swim test",
   "expected": "Intervals that are hard but even"
  },
  {
   "date": "2027-04-12",
   "decision": "One easy week",
   "trigger": "Three building weeks in a row",
   "expected": "Fresh legs for the big weeks"
  }
 ]
};

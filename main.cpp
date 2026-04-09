#include <fstream>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

class Student {
private:
    string regNo, name;
    int cat1, cat2, fat;
    int total;
    float average;
    char grade;

public:
    Student() {}

    Student(string r, string n, int c1, int c2, int f) {
        regNo = r;
        name = n;
        cat1 = c1;
        cat2 = c2;
        fat = f;
        computeResult();
    }

    string getRegNo() { return regNo; }
    int getTotal() { return total; }
    char getGrade() { return grade; }

    void computeResult() {
        total = cat1 + cat2 + fat;
        average = total / 3.0f;

        if (average >= 80) grade = 'A';
        else if (average >= 60) grade = 'B';
        else if (average >= 40) grade = 'C';
        else grade = 'F';
    }

    void updateMarks(int c1, int c2, int f) {
        cat1 = c1;
        cat2 = c2;
        fat = f;
        computeResult();
    }

    void display() {
        cout << "\nRegNo: " << regNo
             << "\nName: " << name
             << "\nCAT1: " << cat1
             << "\nCAT2: " << cat2
             << "\nFAT: " << fat
             << "\nTotal: " << total
             << "\nAverage: " << average
             << "\nGrade: " << grade << endl;
    }

    void writeToFile(ofstream &file) {
        file << regNo << " " << name << " "
             << cat1 << " " << cat2 << " " << fat << endl;
    }

    bool readFromFile(ifstream &file) {
        if (file >> regNo >> name >> cat1 >> cat2 >> fat) {
            computeResult();
            return true;
        }
        return false;
    }
};

class StudentManager {
private:
    vector<Student> students;
    string filename = "students.txt";

public:
    void loadFromFile() {
        ifstream file(filename);

        if (!file) {
            cout << "No existing file. Starting fresh.\n";
            return;
        }

        Student s;
        while (s.readFromFile(file)) {
            students.push_back(s);
        }

        file.close();
    }

    void saveToFile() {
        ofstream file(filename);

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            students[i].writeToFile(file);
        }

        file.close();
    }

    bool isDuplicate(string reg) {
        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            if (students[i].getRegNo() == reg)
                return true;
        }
        return false;
    }

    void addStudent() {
        string r, n;
        int c1, c2, f;

        cout << "Enter RegNo: ";
        cin >> r;

        if (isDuplicate(r)) {
            cout << "Duplicate RegNo not allowed!\n";
            return;
        }

        cout << "Enter Name: ";
        cin >> n;

        cout << "Enter CAT1 CAT2 FAT: ";
        cin >> c1 >> c2 >> f;

        if (c1 < 0 || c1 > 100 || c2 < 0 || c2 > 100 || f < 0 || f > 100) {
            cout << "Invalid marks!\n";
            return;
        }

        students.push_back(Student(r, n, c1, c2, f));
        cout << "Student added successfully!\n";
    }

    void searchStudent() {
        string r;
        cout << "Enter RegNo: ";
        cin >> r;

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            if (students[i].getRegNo() == r) {
                students[i].display();
                return;
            }
        }

        cout << "Student not found!\n";
    }

    void updateStudent() {
        string r;
        cout << "Enter RegNo: ";
        cin >> r;

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            if (students[i].getRegNo() == r) {
                int c1, c2, f;

                cout << "Enter new marks: ";
                cin >> c1 >> c2 >> f;

                if (c1 < 0 || c1 > 100 || c2 < 0 || c2 > 100 || f < 0 || f > 100) {
                    cout << "Invalid marks!\n";
                    return;
                }

                students[i].updateMarks(c1, c2, f);
                cout << "Updated successfully!\n";
                return;
            }
        }

        cout << "Student not found!\n";
    }

    void deleteStudent() {
        string r;
        cout << "Enter RegNo: ";
        cin >> r;

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            if (students[i].getRegNo() == r) {
                char confirm;
                cout << "Confirm delete (y/n): ";
                cin >> confirm;

                if (confirm == 'y') {
                    students.erase(students.begin() + i);
                    cout << "Deleted successfully!\n";
                }
                return;
            }
        }

        cout << "Student not found!\n";
    }

    void reports() {
        if (students.size() == 0) {
            cout << "No data available!\n";
            return;
        }

        int highest = students[0].getTotal();
        int lowest = students[0].getTotal();
        float sum = 0;

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            int t = students[i].getTotal();

            if (t > highest) highest = t;
            if (t < lowest) lowest = t;

            sum += t;
        }

        cout << "\nTopper(s):\n";
        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            if (students[i].getTotal() == highest)
                students[i].display();
        }

        cout << "\nClass Statistics:\n";
        cout << "Highest: " << highest << endl;
        cout << "Lowest: " << lowest << endl;
        cout << "Average: " << sum / students.size() << endl;

        int A = 0, B = 0, C = 0, F = 0;

        for (int i = 0; i < static_cast<int>(students.size()); i++) {
            char g = students[i].getGrade();

            if (g == 'A') A++;
            else if (g == 'B') B++;
            else if (g == 'C') C++;
            else F++;
        }

        cout << "\nGrade Distribution:\n";
        cout << "A: " << A << " B: " << B
             << " C: " << C << " Fail: " << F << endl;
    }
};

int main() {
    StudentManager sm;
    sm.loadFromFile();

    int choice;

    do {
        cout << "\n--- Mentor Dashboard ---\n";
        cout << "1. Add Student\n2. Search\n3. Update\n4. Delete\n5. Reports\n6. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        switch (choice) {
            case 1: sm.addStudent(); break;
            case 2: sm.searchStudent(); break;
            case 3: sm.updateStudent(); break;
            case 4: sm.deleteStudent(); break;
            case 5: sm.reports(); break;
            case 6: sm.saveToFile(); cout << "Data saved!\n"; break;
            default: cout << "Invalid choice!\n";
        }

    } while (choice != 6);

    return 0;
}
